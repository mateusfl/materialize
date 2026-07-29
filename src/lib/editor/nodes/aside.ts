import { mergeAttributes, Node } from "@tiptap/core";
import type { Schema } from "@tiptap/pm/model";
import { SvelteNodeViewRenderer } from "svelte-tiptap";
import {
	type AsideRatio,
	type AsideSide,
	isAsideRatio,
	isAsideSide,
} from "../types";
import AsideLayoutView from "./AsideLayoutView.svelte";

export type AsideLayoutAttrs = {
	side: AsideSide;
	ratio: AsideRatio;
};

function createAsideLayoutNode(schema: Schema, attrs: AsideLayoutAttrs) {
	const layoutType = schema.nodes.asideLayout;
	const asideType = schema.nodes.aside;
	const mainType = schema.nodes.main;
	const paragraphType = schema.nodes.paragraph;
	if (!layoutType || !asideType || !mainType || !paragraphType) return null;

	return layoutType.create(attrs, [
		asideType.create(null, paragraphType.create()),
		mainType.create(null, paragraphType.create()),
	]);
}

/** Lateral cell — only valid inside `asideLayout`. */
export const Aside = Node.create({
	name: "aside",
	content: "block+",
	isolating: true,
	defining: true,
	selectable: false,
	draggable: false,

	parseHTML() {
		return [{ tag: 'div[data-type="aside"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return [
			"div",
			mergeAttributes(HTMLAttributes, {
				"data-type": "aside",
				class: "editor-aside-cell",
			}),
			0,
		];
	},
});

/** Main flow cell — only valid inside `asideLayout`. */
export const Main = Node.create({
	name: "main",
	content: "block+",
	isolating: true,
	defining: true,
	selectable: false,
	draggable: false,

	parseHTML() {
		return [{ tag: 'div[data-type="aside-main"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return [
			"div",
			mergeAttributes(HTMLAttributes, {
				"data-type": "aside-main",
				class: "editor-aside-main",
			}),
			0,
		];
	},
});

/**
 * Section block: short lateral column beside a wider main flow.
 * Same TipTap JSON shape as other containers — attrs + nested block children.
 */
export const AsideLayout = Node.create({
	name: "asideLayout",
	group: "block",
	content: "aside main",
	defining: true,
	isolating: true,
	selectable: true,
	draggable: false,

	addAttributes() {
		return {
			side: {
				default: "left" satisfies AsideSide,
				parseHTML: (element) => {
					const value = element.getAttribute("data-side");
					return isAsideSide(value) ? value : "left";
				},
				renderHTML: (attributes) => ({
					"data-side": isAsideSide(attributes.side) ? attributes.side : "left",
				}),
			},
			ratio: {
				default: "1-3" satisfies AsideRatio,
				parseHTML: (element) => {
					const value = element.getAttribute("data-ratio");
					return isAsideRatio(value) ? value : "1-3";
				},
				renderHTML: (attributes) => ({
					"data-ratio": isAsideRatio(attributes.ratio)
						? attributes.ratio
						: "1-3",
				}),
			},
		};
	},

	parseHTML() {
		return [{ tag: 'div[data-type="aside-layout"]' }];
	},

	addNodeView() {
		return SvelteNodeViewRenderer(AsideLayoutView);
	},

	renderHTML({ node, HTMLAttributes }) {
		const side = isAsideSide(node.attrs.side) ? node.attrs.side : "left";
		const ratio = isAsideRatio(node.attrs.ratio) ? node.attrs.ratio : "1-3";
		const cols = ratio === "1-2" ? "1fr 2fr" : "1fr 3fr";

		return [
			"div",
			mergeAttributes(HTMLAttributes, {
				"data-type": "aside-layout",
				"data-side": side,
				"data-ratio": ratio,
				class: "editor-aside-layout",
				style: `--aside-grid-columns: ${cols}`,
			}),
			0,
		];
	},

	addCommands() {
		return {
			insertAsideLayout:
				(partial = {}) =>
				({ editor, tr, dispatch }) => {
					const side = isAsideSide(partial.side) ? partial.side : "left";
					const ratio = isAsideRatio(partial.ratio) ? partial.ratio : "1-3";
					const node = createAsideLayoutNode(editor.schema, { side, ratio });
					if (!node) return false;

					if (dispatch) {
						tr.replaceSelectionWith(node).scrollIntoView();
						dispatch(tr);
					}
					return true;
				},

			setAsideLayout:
				(partial) =>
				({ state, tr, dispatch }) => {
					const { $from } = state.selection;
					let depth = $from.depth;
					while (depth > 0) {
						const node = $from.node(depth);
						if (node.type.name === "asideLayout") {
							const next = {
								side: isAsideSide(partial.side)
									? partial.side
									: isAsideSide(node.attrs.side)
										? node.attrs.side
										: "left",
								ratio: isAsideRatio(partial.ratio)
									? partial.ratio
									: isAsideRatio(node.attrs.ratio)
										? node.attrs.ratio
										: "1-3",
							};
							if (dispatch) {
								tr.setNodeMarkup($from.before(depth), undefined, {
									...node.attrs,
									...next,
								});
								dispatch(tr);
							}
							return true;
						}
						depth -= 1;
					}
					return false;
				},
		};
	},
});

declare module "@tiptap/core" {
	interface Commands<ReturnType> {
		asideLayout: {
			insertAsideLayout: (partial?: Partial<AsideLayoutAttrs>) => ReturnType;
			setAsideLayout: (partial: Partial<AsideLayoutAttrs>) => ReturnType;
		};
	}
}
