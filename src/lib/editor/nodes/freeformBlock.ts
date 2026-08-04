import { mergeAttributes, Node } from "@tiptap/core";
import { Fragment, type Node as PMNode } from "@tiptap/pm/model";
import { Plugin } from "@tiptap/pm/state";
import { SvelteNodeViewRenderer } from "svelte-tiptap";
import {
	DEFAULT_FREEFORM_GEOM,
	DEFAULT_FREEFORM_TEXT,
	DEFAULT_FREEFORM_TYPOGRAPHY,
	DEFAULT_ROTATION,
	isFreeformMode,
	normalizeFreeformGeom,
	normalizeFreeformKind,
	normalizeRotation,
	normalizeTextAlign,
	type FreeformKind,
} from "../freeform/geometry";
import FreeformBlockView from "./FreeformBlockView.svelte";

function findFreeformPageDepth($from: {
	depth: number;
	node: (d: number) => { type: { name: string }; attrs: Record<string, unknown> };
}): number {
	for (let d = $from.depth; d > 0; d--) {
		if ($from.node(d).type.name === "page") return d;
	}
	return -1;
}

function defaultFreeformTextBlock(schema: PMNode["type"]["schema"]): PMNode {
	return schema.nodes.freeformBlock.create({
		kind: "text",
		...DEFAULT_FREEFORM_GEOM,
		text: DEFAULT_FREEFORM_TEXT,
		src: "",
		alt: "",
	});
}

/** Strip flow blocks from freeform pages (and freeform atoms from flow pages). */
function coercePageContent(page: PMNode): PMNode | null {
	const schema = page.type.schema;
	const freeformType = schema.nodes.freeformBlock;
	if (!freeformType) return null;

	if (isFreeformMode(page.attrs.mode)) {
		const kept: PMNode[] = [];
		page.forEach((child) => {
			if (child.type.name === "freeformBlock") kept.push(child);
		});
		if (kept.length === page.childCount && kept.length > 0) return null;
		const content =
			kept.length > 0 ? Fragment.from(kept) : Fragment.from(defaultFreeformTextBlock(schema));
		return page.copy(content);
	}

	const kept: PMNode[] = [];
	page.forEach((child) => {
		if (child.type.name !== "freeformBlock") kept.push(child);
	});
	if (kept.length === page.childCount) return null;
	const paragraph = schema.nodes.paragraph;
	const content =
		kept.length > 0
			? Fragment.from(kept)
			: Fragment.from(paragraph?.create() ?? defaultFreeformTextBlock(schema));
	return page.copy(content);
}

export const FreeformBlock = Node.create({
	name: "freeformBlock",
	/** Not in `block` — freeform pages use `freeformBlock+`, flow uses `block+`. */
	atom: true,
	draggable: false,
	selectable: true,

	addAttributes() {
		return {
			kind: {
				default: "text" as FreeformKind,
				parseHTML: (element) =>
					normalizeFreeformKind(element.getAttribute("data-kind")),
				renderHTML: (attributes) => ({
					"data-kind": normalizeFreeformKind(attributes.kind),
				}),
			},
			x: {
				default: DEFAULT_FREEFORM_GEOM.x,
				parseHTML: (element) => {
					const n = Number.parseFloat(element.getAttribute("data-x") ?? "");
					return Number.isFinite(n) ? n : DEFAULT_FREEFORM_GEOM.x;
				},
				renderHTML: (attributes) => ({ "data-x": String(attributes.x) }),
			},
			y: {
				default: DEFAULT_FREEFORM_GEOM.y,
				parseHTML: (element) => {
					const n = Number.parseFloat(element.getAttribute("data-y") ?? "");
					return Number.isFinite(n) ? n : DEFAULT_FREEFORM_GEOM.y;
				},
				renderHTML: (attributes) => ({ "data-y": String(attributes.y) }),
			},
			w: {
				default: DEFAULT_FREEFORM_GEOM.w,
				parseHTML: (element) => {
					const n = Number.parseFloat(element.getAttribute("data-w") ?? "");
					return Number.isFinite(n) ? n : DEFAULT_FREEFORM_GEOM.w;
				},
				renderHTML: (attributes) => ({ "data-w": String(attributes.w) }),
			},
			h: {
				default: DEFAULT_FREEFORM_GEOM.h,
				parseHTML: (element) => {
					const n = Number.parseFloat(element.getAttribute("data-h") ?? "");
					return Number.isFinite(n) ? n : DEFAULT_FREEFORM_GEOM.h;
				},
				renderHTML: (attributes) => ({ "data-h": String(attributes.h) }),
			},
			zIndex: {
				default: DEFAULT_FREEFORM_GEOM.zIndex,
				parseHTML: (element) => {
					const n = Number.parseInt(
						element.getAttribute("data-z-index") ?? "",
						10,
					);
					return Number.isFinite(n) ? n : DEFAULT_FREEFORM_GEOM.zIndex;
				},
				renderHTML: (attributes) => ({
					"data-z-index": String(attributes.zIndex),
				}),
			},
			rotation: {
				default: DEFAULT_ROTATION,
				parseHTML: (element) =>
					normalizeRotation(element.getAttribute("data-rotation")),
				renderHTML: (attributes) => {
					const r = normalizeRotation(attributes.rotation);
					return r === 0 ? {} : { "data-rotation": String(r) };
				},
			},
			fontFamily: {
				default: DEFAULT_FREEFORM_TYPOGRAPHY.fontFamily,
				parseHTML: (element) =>
					element.getAttribute("data-font-family") ??
					DEFAULT_FREEFORM_TYPOGRAPHY.fontFamily,
				renderHTML: (attributes) => ({
					"data-font-family": String(
						attributes.fontFamily ?? DEFAULT_FREEFORM_TYPOGRAPHY.fontFamily,
					),
				}),
			},
			fontSize: {
				default: DEFAULT_FREEFORM_TYPOGRAPHY.fontSize,
				parseHTML: (element) => {
					const n = Number.parseFloat(
						element.getAttribute("data-font-size") ?? "",
					);
					return Number.isFinite(n)
						? n
						: DEFAULT_FREEFORM_TYPOGRAPHY.fontSize;
				},
				renderHTML: (attributes) => ({
					"data-font-size": String(
						attributes.fontSize ?? DEFAULT_FREEFORM_TYPOGRAPHY.fontSize,
					),
				}),
			},
			color: {
				default: DEFAULT_FREEFORM_TYPOGRAPHY.color,
				parseHTML: (element) =>
					element.getAttribute("data-color") ??
					DEFAULT_FREEFORM_TYPOGRAPHY.color,
				renderHTML: (attributes) => ({
					"data-color": String(
						attributes.color ?? DEFAULT_FREEFORM_TYPOGRAPHY.color,
					),
				}),
			},
			textAlign: {
				default: DEFAULT_FREEFORM_TYPOGRAPHY.textAlign,
				parseHTML: (element) =>
					normalizeTextAlign(element.getAttribute("data-text-align")),
				renderHTML: (attributes) => ({
					"data-text-align": normalizeTextAlign(attributes.textAlign),
				}),
			},
			fontWeight: {
				default: DEFAULT_FREEFORM_TYPOGRAPHY.fontWeight,
				parseHTML: (element) =>
					element.getAttribute("data-font-weight") ??
					DEFAULT_FREEFORM_TYPOGRAPHY.fontWeight,
				renderHTML: (attributes) => ({
					"data-font-weight": String(
						attributes.fontWeight ?? DEFAULT_FREEFORM_TYPOGRAPHY.fontWeight,
					),
				}),
			},
			fontStyle: {
				default: DEFAULT_FREEFORM_TYPOGRAPHY.fontStyle,
				parseHTML: (element) =>
					element.getAttribute("data-font-style") ??
					DEFAULT_FREEFORM_TYPOGRAPHY.fontStyle,
				renderHTML: (attributes) => ({
					"data-font-style": String(
						attributes.fontStyle ?? DEFAULT_FREEFORM_TYPOGRAPHY.fontStyle,
					),
				}),
			},
			text: {
				default: DEFAULT_FREEFORM_TEXT,
				parseHTML: (element) =>
					element.getAttribute("data-text") ?? DEFAULT_FREEFORM_TEXT,
				renderHTML: (attributes) => ({
					"data-text": String(attributes.text ?? ""),
				}),
			},
			src: {
				default: "",
				parseHTML: (element) => element.getAttribute("data-src") ?? "",
				renderHTML: (attributes) =>
					attributes.src ? { "data-src": String(attributes.src) } : {},
			},
			alt: {
				default: "",
				parseHTML: (element) => element.getAttribute("data-alt") ?? "",
				renderHTML: (attributes) =>
					attributes.alt ? { "data-alt": String(attributes.alt) } : {},
			},
		};
	},

	parseHTML() {
		return [{ tag: 'div[data-type="freeform-block"]' }];
	},

	renderHTML({ HTMLAttributes, node }) {
		const geom = normalizeFreeformGeom({
			x: node.attrs.x,
			y: node.attrs.y,
			w: node.attrs.w,
			h: node.attrs.h,
			zIndex: node.attrs.zIndex,
		});
		const kind = normalizeFreeformKind(node.attrs.kind);
		return [
			"div",
			mergeAttributes(HTMLAttributes, {
				"data-type": "freeform-block",
				"data-kind": kind,
				"data-x": String(geom.x),
				"data-y": String(geom.y),
				"data-w": String(geom.w),
				"data-h": String(geom.h),
				"data-z-index": String(geom.zIndex),
				"data-rotation": String(normalizeRotation(node.attrs.rotation)),
				...(kind === "text"
					? {
							"data-text": String(node.attrs.text ?? ""),
							"data-font-family": String(
								node.attrs.fontFamily ??
									DEFAULT_FREEFORM_TYPOGRAPHY.fontFamily,
							),
							"data-font-size": String(
								node.attrs.fontSize ??
									DEFAULT_FREEFORM_TYPOGRAPHY.fontSize,
							),
							"data-color": String(
								node.attrs.color ?? DEFAULT_FREEFORM_TYPOGRAPHY.color,
							),
							"data-text-align": normalizeTextAlign(node.attrs.textAlign),
						}
					: {
							"data-src": String(node.attrs.src ?? ""),
							"data-alt": String(node.attrs.alt ?? ""),
						}),
			}),
		];
	},

	addNodeView() {
		const renderer = SvelteNodeViewRenderer(FreeformBlockView);
		return (props) => {
			const view = renderer(props);
			const previous = view.stopEvent?.bind(view);
			view.stopEvent = (event) => {
				const target = event.target;
				if (
					target instanceof HTMLElement &&
					(target.isContentEditable ||
						target.closest("[contenteditable='true']"))
				) {
					return true;
				}
				return previous?.(event) ?? false;
			};
			return view;
		};
	},

	addProseMirrorPlugins() {
		return [
			new Plugin({
				appendTransaction(_transactions, _oldState, newState) {
					const replacements: { from: number; to: number; node: PMNode }[] =
						[];
					newState.doc.forEach((page, offset) => {
						if (page.type.name !== "page") return;
						const next = coercePageContent(page);
						if (next) {
							replacements.push({
								from: offset,
								to: offset + page.nodeSize,
								node: next,
							});
						}
					});
					if (replacements.length === 0) return null;
					const tr = newState.tr;
					for (let i = replacements.length - 1; i >= 0; i--) {
						const { from, to, node } = replacements[i]!;
						tr.replaceWith(from, to, node);
					}
					return tr;
				},
			}),
		];
	},

	addCommands() {
		return {
			insertFreeformText:
				(partial?: { x?: number; y?: number; text?: string }) =>
				({ editor, state }) => {
					const { $from } = state.selection;
					const pageDepth = findFreeformPageDepth($from);
					if (pageDepth === -1) return false;
					const page = $from.node(pageDepth);
					if (page.attrs.mode !== "freeform") return false;

					const count = page.childCount;
					const attrs = {
						kind: "text" as const,
						...normalizeFreeformGeom({
							x: partial?.x ?? 48 + (count % 5) * 24,
							y: partial?.y ?? 64 + (count % 5) * 24,
							zIndex: count + 1,
						}),
						text: partial?.text ?? DEFAULT_FREEFORM_TEXT,
						src: "",
						alt: "",
					};
					const block = state.schema.nodes.freeformBlock.create(attrs);
					const pagePos = $from.before(pageDepth);
					const insertPos = pagePos + page.nodeSize - 1;
					return editor
						.chain()
						.insertContentAt(insertPos, block.toJSON())
						.run();
				},
			insertFreeformImage:
				(partial?: {
					x?: number;
					y?: number;
					src?: string;
					alt?: string;
					w?: number;
					h?: number;
				}) =>
				({ editor, state }) => {
					const { $from } = state.selection;
					const pageDepth = findFreeformPageDepth($from);
					if (pageDepth === -1) return false;
					const page = $from.node(pageDepth);
					if (page.attrs.mode !== "freeform") return false;

					const src = typeof partial?.src === "string" ? partial.src.trim() : "";
					if (!src) return false;

					const count = page.childCount;
					const attrs = {
						kind: "image" as const,
						...normalizeFreeformGeom({
							x: partial?.x ?? 80 + (count % 4) * 28,
							y: partial?.y ?? 120 + (count % 4) * 28,
							w: partial?.w ?? 240,
							h: partial?.h ?? 160,
							zIndex: count + 1,
						}),
						text: "",
						src,
						alt: partial?.alt?.trim() || "Imagem",
					};
					const block = state.schema.nodes.freeformBlock.create(attrs);
					const pagePos = $from.before(pageDepth);
					const insertPos = pagePos + page.nodeSize - 1;
					return editor
						.chain()
						.insertContentAt(insertPos, block.toJSON())
						.run();
				},
			/** @deprecated alias — prefer insertFreeformText */
			insertFreeformBlock:
				(partial?: { x?: number; y?: number }) =>
				({ commands }) =>
					commands.insertFreeformText(partial),
		};
	},
});

declare module "@tiptap/core" {
	interface Commands<ReturnType> {
		freeformBlock: {
			insertFreeformText: (partial?: {
				x?: number;
				y?: number;
				text?: string;
			}) => ReturnType;
			insertFreeformImage: (partial?: {
				x?: number;
				y?: number;
				src?: string;
				alt?: string;
				w?: number;
				h?: number;
			}) => ReturnType;
			insertFreeformBlock: (partial?: {
				x?: number;
				y?: number;
			}) => ReturnType;
		};
	}
}
