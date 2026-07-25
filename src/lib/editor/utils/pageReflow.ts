import type { Editor } from "@tiptap/core";
import { Fragment, type Node as PMNode } from "@tiptap/pm/model";
import type { Transaction } from "@tiptap/pm/state";
import { emptyFooter, emptyHeader, type PageLayout } from "../types";
import {
	findOverflowChildIndex,
	getManchaTop,
	getPageBodyLimitBottom,
	getPageDom,
	getPagePositions,
	PAGE_REFLOW_META,
} from "./pageGeometry";
import { normalizePageDefaults, normalizePageLayout } from "./pageLayout";

type FlatOverflow = {
	kind: "flat";
	pageIndex: number;
	fromChild: number;
};

type ColumnOverflow = {
	kind: "column";
	pageIndex: number;
	columnIndex: number;
	fromChild: number;
};

type Overflow = FlatOverflow | ColumnOverflow;

function resolvePageLayout(page: PMNode, doc: PMNode): PageLayout {
	const defaults = normalizePageDefaults(doc.attrs.pageDefaults);
	return page.attrs.layout
		? normalizePageLayout(page.attrs.layout)
		: defaults.layout;
}

function findColumnLayout(
	page: PMNode,
	pagePos: number,
): { node: PMNode; pos: number } | null {
	let pos = pagePos + 1;
	for (let i = 0; i < page.childCount; i++) {
		const child = page.child(i);
		if (child.type.name === "columnLayout") {
			return { node: child, pos };
		}
		pos += child.nodeSize;
	}
	return null;
}

function collectNodesFrom(parent: PMNode, fromChild: number): PMNode[] {
	const nodes: PMNode[] = [];
	for (let i = fromChild; i < parent.childCount; i++) {
		nodes.push(parent.child(i));
	}
	return nodes;
}

function deleteChildrenFrom(
	tr: Transaction,
	parentPos: number,
	parent: PMNode,
	fromChild: number,
): Transaction {
	if (fromChild >= parent.childCount) return tr;

	let start = parentPos + 1;
	for (let i = 0; i < fromChild; i++) {
		start += parent.child(i).nodeSize;
	}
	const end = parentPos + parent.nodeSize - 1;

	if (fromChild === 0) {
		const paragraph = tr.doc.type.schema.nodes.paragraph?.create();
		if (!paragraph) return tr;
		return tr.replaceWith(start, end, paragraph);
	}

	return tr.delete(start, end);
}

function createPageWithLayout(
	schema: PMNode["type"]["schema"],
	sourcePage: PMNode,
	layout: PageLayout,
): PMNode | null {
	const paragraph = schema.nodes.paragraph?.create();
	const pageType = schema.nodes.page;
	if (!paragraph || !pageType) return null;

	const attrs = {
		header: { ...emptyHeader(), ...(sourcePage.attrs.header ?? {}) },
		footer: { ...emptyFooter(), ...(sourcePage.attrs.footer ?? {}) },
		layout: { ...layout },
	};

	if (layout.columns <= 1) {
		return pageType.create(attrs, paragraph);
	}

	const columnType = schema.nodes.column;
	const layoutType = schema.nodes.columnLayout;
	if (!columnType || !layoutType) return pageType.create(attrs, paragraph);

	const columns = Array.from({ length: layout.columns }, () =>
		columnType.create(null, schema.nodes.paragraph.create()),
	);
	return pageType.create(
		attrs,
		layoutType.create({ columns: layout.columns }, Fragment.from(columns)),
	);
}

function insertBlocksAt(
	tr: Transaction,
	insertPos: number,
	blocks: PMNode[],
): Transaction {
	if (blocks.length === 0) return tr;
	return tr.insert(insertPos, Fragment.from(blocks));
}

/**
 * Prepend blocks into the leftmost content slot of a page
 * (flat page body, or first column of columnLayout).
 */
function prependBlocksToPage(
	tr: Transaction,
	pageIndex: number,
	blocks: PMNode[],
): Transaction {
	if (blocks.length === 0) return tr;

	const positions = getPagePositions(tr.doc);
	const pagePos = positions[pageIndex];
	const page = tr.doc.child(pageIndex);
	const layout = findColumnLayout(page, pagePos);

	if (!layout) {
		// Replace leading empty paragraph when page is placeholder-only.
		if (
			page.childCount === 1 &&
			page.firstChild?.type.name === "paragraph" &&
			page.firstChild.content.size === 0
		) {
			return tr.replaceWith(
				pagePos + 1,
				pagePos + page.nodeSize - 1,
				Fragment.from(blocks),
			);
		}
		return insertBlocksAt(tr, pagePos + 1, blocks);
	}

	const col0 = layout.node.child(0);
	const col0Pos = layout.pos + 1;
	if (
		col0.childCount === 1 &&
		col0.firstChild?.type.name === "paragraph" &&
		col0.firstChild.content.size === 0
	) {
		return tr.replaceWith(
			col0Pos + 1,
			col0Pos + col0.nodeSize - 1,
			Fragment.from(blocks),
		);
	}
	return insertBlocksAt(tr, col0Pos + 1, blocks);
}

function prependBlocksToColumn(
	tr: Transaction,
	pageIndex: number,
	columnIndex: number,
	blocks: PMNode[],
): Transaction {
	if (blocks.length === 0) return tr;

	const positions = getPagePositions(tr.doc);
	const pagePos = positions[pageIndex];
	const page = tr.doc.child(pageIndex);
	const layout = findColumnLayout(page, pagePos);
	if (!layout || columnIndex >= layout.node.childCount) {
		return prependBlocksToPage(tr, pageIndex, blocks);
	}

	let colPos = layout.pos + 1;
	for (let i = 0; i < columnIndex; i++) {
		colPos += layout.node.child(i).nodeSize;
	}
	const col = layout.node.child(columnIndex);

	if (
		col.childCount === 1 &&
		col.firstChild?.type.name === "paragraph" &&
		col.firstChild.content.size === 0
	) {
		return tr.replaceWith(
			colPos + 1,
			colPos + col.nodeSize - 1,
			Fragment.from(blocks),
		);
	}
	return insertBlocksAt(tr, colPos + 1, blocks);
}

function ensureFollowingPage(
	tr: Transaction,
	pageIndex: number,
): { tr: Transaction; nextIndex: number } {
	if (pageIndex + 1 < tr.doc.childCount) {
		return { tr, nextIndex: pageIndex + 1 };
	}

	const positions = getPagePositions(tr.doc);
	const pagePos = positions[pageIndex];
	const page = tr.doc.child(pageIndex);
	const layout = resolvePageLayout(page, tr.doc);
	const newPage = createPageWithLayout(tr.doc.type.schema, page, layout);
	if (!newPage) return { tr, nextIndex: pageIndex };

	const insertAt = pagePos + page.nodeSize;
	tr = tr.insert(insertAt, newPage);
	return { tr, nextIndex: pageIndex + 1 };
}

export function findFirstOverflow(editor: Editor): Overflow | null {
	const { view, state } = editor;
	const positions = getPagePositions(state.doc);

	for (let pageIndex = 0; pageIndex < state.doc.childCount; pageIndex++) {
		const pagePos = positions[pageIndex];
		const page = state.doc.child(pageIndex);
		const pageDom = getPageDom(view, pagePos);
		if (!pageDom) continue;

		const limitBottom = getPageBodyLimitBottom(pageDom);
		if (limitBottom == null) continue;
		const manchaTop = getManchaTop(pageDom);

		const layout = findColumnLayout(page, pagePos);
		const pageLayout = resolvePageLayout(page, state.doc);

		if (layout && pageLayout.columns > 1) {
			let colPos = layout.pos + 1;
			for (let c = 0; c < layout.node.childCount; c++) {
				const col = layout.node.child(c);
				const fromChild = findOverflowChildIndex(
					view,
					col,
					colPos,
					limitBottom,
					manchaTop,
				);
				if (fromChild !== null) {
					return {
						kind: "column",
						pageIndex,
						columnIndex: c,
						fromChild,
					};
				}
				colPos += col.nodeSize;
			}
			continue;
		}

		const fromChild = findOverflowChildIndex(
			view,
			page,
			pagePos,
			limitBottom,
			manchaTop,
		);
		if (fromChild !== null) {
			return { kind: "flat", pageIndex, fromChild };
		}
	}

	return null;
}

export function applyOverflowMove(editor: Editor, overflow: Overflow): boolean {
	const { state } = editor;
	let tr = state.tr;
	const positions = getPagePositions(state.doc);
	const pagePos = positions[overflow.pageIndex];
	const page = state.doc.child(overflow.pageIndex);

	if (overflow.kind === "flat") {
		const moving = collectNodesFrom(page, overflow.fromChild);
		if (moving.length === 0) return false;

		tr = deleteChildrenFrom(tr, pagePos, page, overflow.fromChild);
		const ensured = ensureFollowingPage(tr, overflow.pageIndex);
		tr = ensured.tr;
		tr = prependBlocksToPage(tr, ensured.nextIndex, moving);
	} else {
		const layout = findColumnLayout(page, pagePos);
		if (!layout) return false;

		let colPos = layout.pos + 1;
		for (let i = 0; i < overflow.columnIndex; i++) {
			colPos += layout.node.child(i).nodeSize;
		}
		const col = layout.node.child(overflow.columnIndex);
		const moving = collectNodesFrom(col, overflow.fromChild);
		if (moving.length === 0) return false;

		tr = deleteChildrenFrom(tr, colPos, col, overflow.fromChild);

		const isLastColumn = overflow.columnIndex >= layout.node.childCount - 1;
		if (!isLastColumn) {
			tr = prependBlocksToColumn(
				tr,
				overflow.pageIndex,
				overflow.columnIndex + 1,
				moving,
			);
		} else {
			const ensured = ensureFollowingPage(tr, overflow.pageIndex);
			tr = ensured.tr;
			tr = prependBlocksToPage(tr, ensured.nextIndex, moving);
		}
	}

	if (!tr.docChanged) return false;

	tr.setMeta(PAGE_REFLOW_META, true);
	tr.setMeta("addToHistory", false);
	editor.view.dispatch(tr);
	return true;
}

let reflowScheduled = false;
let cascadeDepth = 0;
const MAX_CASCADE = 60;

export function schedulePageReflow(
	editor: Editor,
	options?: { resetCascade?: boolean },
): void {
	if (options?.resetCascade) cascadeDepth = 0;
	if (reflowScheduled) return;
	reflowScheduled = true;
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			reflowScheduled = false;
			runPageReflow(editor);
		});
	});
}

export function runPageReflow(editor: Editor): void {
	if (editor.isDestroyed || !editor.view.dom.isConnected) return;
	if (cascadeDepth >= MAX_CASCADE) {
		cascadeDepth = 0;
		return;
	}

	const overflow = findFirstOverflow(editor);
	if (!overflow) {
		cascadeDepth = 0;
		return;
	}

	const moved = applyOverflowMove(editor, overflow);
	if (!moved) {
		cascadeDepth = 0;
		return;
	}

	cascadeDepth += 1;
	schedulePageReflow(editor);
}
