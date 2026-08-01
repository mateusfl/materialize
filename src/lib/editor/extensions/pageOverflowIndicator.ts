import { Extension } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import {
	Decoration,
	DecorationSet,
	type EditorView,
} from "@tiptap/pm/view";
import {
	getPageBodyLimitBottom,
	getPageDom,
	getPagePositions,
	OVERFLOW_TOLERANCE_PX,
} from "../utils/pageGeometry";
import { isFreeformMode } from "../freeform/geometry";
import { normalizePageDefaults, normalizePageLayout } from "../utils/pageLayout";

const OVERFLOW_CLASS = "editor-block--overflow";
const PAGE_OVERFLOW_ATTR = "data-page-has-overflow";

type OverflowPluginState = {
	decorations: DecorationSet;
};

const pageOverflowIndicatorKey = new PluginKey<OverflowPluginState>(
	"pageOverflowIndicator",
);

function findColumnLayout(
	page: PMNode,
	pagePos: number,
): { node: PMNode; pos: number } | null {
	let pos = pagePos + 1;
	for (let i = 0; i < page.childCount; i++) {
		const child = page.child(i);
		// Page-level equal columns only — skip Notion-style resizable sections.
		if (
			child.type.name === "columnLayout" &&
			child.attrs.resizable !== true
		) {
			return { node: child, pos };
		}
		pos += child.nodeSize;
	}
	return null;
}

function resolvePageLayout(page: PMNode, doc: PMNode) {
	const defaults = normalizePageDefaults(doc.attrs.pageDefaults);
	return page.attrs.layout
		? normalizePageLayout(page.attrs.layout)
		: defaults.layout;
}

function clearPageOverflowAttrs(root: HTMLElement): void {
	for (const el of root.querySelectorAll(`[${PAGE_OVERFLOW_ATTR}]`)) {
		el.removeAttribute(PAGE_OVERFLOW_ATTR);
	}
}

function nodeOverflows(
	view: EditorView,
	pos: number,
	limitBottom: number,
): boolean {
	const dom = view.nodeDOM(pos);
	if (!(dom instanceof HTMLElement)) return false;
	return (
		dom.getBoundingClientRect().bottom > limitBottom + OVERFLOW_TOLERANCE_PX
	);
}

function decorateIfOverflows(
	view: EditorView,
	pos: number,
	node: PMNode,
	limitBottom: number,
	out: Decoration[],
): boolean {
	if (!nodeOverflows(view, pos, limitBottom)) return false;
	out.push(
		Decoration.node(pos, pos + node.nodeSize, {
			class: OVERFLOW_CLASS,
		}),
	);
	return true;
}

/**
 * Scan a block flow. `asideLayout` and resizable `columnLayout` expand into
 * cells so each column's children can highlight independently.
 */
function scanFlow(
	view: EditorView,
	parent: PMNode,
	parentPos: number,
	limitBottom: number,
	out: Decoration[],
): boolean {
	let pos = parentPos + 1;
	let found = false;

	for (let i = 0; i < parent.childCount; i++) {
		const child = parent.child(i);

		if (
			child.type.name === "asideLayout" ||
			(child.type.name === "columnLayout" && child.attrs.resizable === true)
		) {
			let cellPos = pos + 1;
			for (let c = 0; c < child.childCount; c++) {
				const cell = child.child(c);
				if (scanFlow(view, cell, cellPos, limitBottom, out)) {
					found = true;
				}
				cellPos += cell.nodeSize;
			}
		} else if (decorateIfOverflows(view, pos, child, limitBottom, out)) {
			found = true;
		}

		pos += child.nodeSize;
	}

	return found;
}

/** Scan only page children that are not page-level `columnLayout`. */
function scanStrayPageChildren(
	view: EditorView,
	page: PMNode,
	pagePos: number,
	limitBottom: number,
	out: Decoration[],
): boolean {
	let pos = pagePos + 1;
	let found = false;

	for (let i = 0; i < page.childCount; i++) {
		const child = page.child(i);
		// Skip equal page columns; still scan Notion-style resizable sections.
		if (
			child.type.name === "columnLayout" &&
			child.attrs.resizable !== true
		) {
			pos += child.nodeSize;
			continue;
		}

		if (
			child.type.name === "asideLayout" ||
			(child.type.name === "columnLayout" && child.attrs.resizable === true)
		) {
			let cellPos = pos + 1;
			for (let c = 0; c < child.childCount; c++) {
				const cell = child.child(c);
				if (scanFlow(view, cell, cellPos, limitBottom, out)) {
					found = true;
				}
				cellPos += cell.nodeSize;
			}
		} else if (decorateIfOverflows(view, pos, child, limitBottom, out)) {
			found = true;
		}

		pos += child.nodeSize;
	}

	return found;
}

function measureOverflow(view: EditorView): {
	decorations: Decoration[];
	overflowPagePositions: number[];
} {
	const decorations: Decoration[] = [];
	const overflowPagePositions: number[] = [];
	const doc = view.state.doc;
	const positions = getPagePositions(doc);

	for (let pageIndex = 0; pageIndex < doc.childCount; pageIndex++) {
		const pagePos = positions[pageIndex];
		const page = doc.child(pageIndex);
		if (isFreeformMode(page.attrs.mode)) continue;

		const pageDom = getPageDom(view, pagePos);
		if (!pageDom) continue;

		const limitBottom = getPageBodyLimitBottom(pageDom);
		if (limitBottom == null) continue;

		let pageHasOverflow = false;
		const layout = findColumnLayout(page, pagePos);
		const pageLayout = resolvePageLayout(page, doc);

		if (layout && pageLayout.columns > 1) {
			let colPos = layout.pos + 1;
			for (let c = 0; c < layout.node.childCount; c++) {
				const col = layout.node.child(c);
				if (scanFlow(view, col, colPos, limitBottom, decorations)) {
					pageHasOverflow = true;
				}
				colPos += col.nodeSize;
			}
			if (scanStrayPageChildren(view, page, pagePos, limitBottom, decorations)) {
				pageHasOverflow = true;
			}
		} else if (scanFlow(view, page, pagePos, limitBottom, decorations)) {
			pageHasOverflow = true;
		}

		if (pageHasOverflow) {
			overflowPagePositions.push(pagePos);
		}
	}

	return { decorations, overflowPagePositions };
}

function applyPageOverflowAttrs(
	view: EditorView,
	overflowPagePositions: number[],
): void {
	clearPageOverflowAttrs(view.dom);
	for (const pagePos of overflowPagePositions) {
		getPageDom(view, pagePos)?.setAttribute(PAGE_OVERFLOW_ATTR, "true");
	}
}

export const PageOverflowIndicator = Extension.create({
	name: "pageOverflowIndicator",

	addProseMirrorPlugins() {
		const editor = this.editor;

		return [
			new Plugin({
				key: pageOverflowIndicatorKey,
				state: {
					init: () => ({ decorations: DecorationSet.empty }),
					apply(tr, prev) {
						const meta = tr.getMeta(pageOverflowIndicatorKey) as
							| OverflowPluginState
							| undefined;
						if (meta?.decorations) {
							return { decorations: meta.decorations };
						}
						if (tr.docChanged) {
							return {
								decorations: prev.decorations.map(tr.mapping, tr.doc),
							};
						}
						return prev;
					},
				},
				props: {
					decorations(state) {
						return (
							pageOverflowIndicatorKey.getState(state)?.decorations ??
							DecorationSet.empty
						);
					},
				},
				view(editorView) {
					let scheduled = false;
					let lastSignature = "";

					const remasure = () => {
						scheduled = false;
						if (editor.isDestroyed || !editorView.dom.isConnected) return;

						const { decorations, overflowPagePositions } =
							measureOverflow(editorView);
						applyPageOverflowAttrs(editorView, overflowPagePositions);

						const signature = [
							...overflowPagePositions,
							...decorations.map((d) => `${d.from}:${d.to}`),
						].join("|");
						if (signature === lastSignature) return;
						lastSignature = signature;

						const tr = editorView.state.tr.setMeta(pageOverflowIndicatorKey, {
							decorations: DecorationSet.create(
								editorView.state.doc,
								decorations,
							),
						});
						tr.setMeta("addToHistory", false);
						editorView.dispatch(tr);
					};

					const schedule = () => {
						if (scheduled) return;
						scheduled = true;
						requestAnimationFrame(() => {
							requestAnimationFrame(remasure);
						});
					};

					const onMedia = (event: Event) => {
						if (!(event.target instanceof HTMLImageElement)) return;
						if (!editorView.dom.contains(event.target)) return;
						schedule();
					};

					editorView.dom.addEventListener("load", onMedia, true);
					editorView.dom.addEventListener("error", onMedia, true);
					schedule();

					return {
						update(_view, prevState) {
							if (editorView.state.doc !== prevState.doc) {
								schedule();
							}
						},
						destroy() {
							scheduled = false;
							editorView.dom.removeEventListener("load", onMedia, true);
							editorView.dom.removeEventListener("error", onMedia, true);
							clearPageOverflowAttrs(editorView.dom);
						},
					};
				},
			}),
		];
	},
});
