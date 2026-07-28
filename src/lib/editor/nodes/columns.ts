import { mergeAttributes, Node } from "@tiptap/core";
import type { Schema } from "@tiptap/pm/model";
import { SvelteNodeViewRenderer } from "svelte-tiptap";
import {
	equalWidths,
	isValidWidths,
	normalizeWidths,
	parseWidthsAttribute,
	widthsToGridTemplate,
} from "../utils/columnWidths";
import ColumnLayoutView from "./ColumnLayoutView.svelte";

export const Column = Node.create({
	name: "column",
	content: "block+",
	isolating: true,
	defining: true,
	selectable: false,
	draggable: false,

	parseHTML() {
		return [{ tag: 'div[data-type="column"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return [
			"div",
			mergeAttributes(HTMLAttributes, {
				"data-type": "column",
				class: "editor-column",
			}),
			0,
		];
	},
});

function resolveColumnCount(value: unknown): 2 | 3 {
	return value === 3 ? 3 : 2;
}

export type ResizableColumnsAttrs = {
	columns: 2 | 3;
	widths: number[];
	resizable: true;
};

function createResizableColumnsNode(
	schema: Schema,
	partial?: { columns?: 2 | 3; widths?: number[] },
) {
	const layoutType = schema.nodes.columnLayout;
	const columnType = schema.nodes.column;
	const paragraphType = schema.nodes.paragraph;
	if (!layoutType || !columnType || !paragraphType) return null;

	const columns = partial?.columns === 3 ? 3 : 2;
	const widths = normalizeWidths(
		partial?.widths ?? equalWidths(columns),
		columns,
	);

	const columnNodes = Array.from({ length: columns }, () =>
		columnType.create(null, paragraphType.create()),
	);

	return layoutType.create(
		{ columns, widths, resizable: true },
		columnNodes,
	);
}

export const ColumnLayout = Node.create({
	name: "columnLayout",
	group: "block",
	content: "column{2,3}",
	defining: true,
	isolating: true,
	selectable: true,
	draggable: false,

	addAttributes() {
		return {
			columns: {
				default: 2,
				parseHTML: (element) => {
					const value = Number.parseInt(
						element.getAttribute("data-columns") ?? "2",
						10,
					);
					return resolveColumnCount(value);
				},
				renderHTML: (attributes) => ({
					"data-columns": String(resolveColumnCount(attributes.columns)),
				}),
			},
			widths: {
				default: null as number[] | null,
				parseHTML: (element) =>
					parseWidthsAttribute(element.getAttribute("data-widths")),
				renderHTML: (attributes) => {
					const columns = resolveColumnCount(attributes.columns);
					const widths = attributes.widths;
					if (!isValidWidths(widths, columns)) return {};
					return { "data-widths": JSON.stringify(widths) };
				},
			},
			/** Section block with gutters — false for page Diagramação mancha. */
			resizable: {
				default: false,
				parseHTML: (element) =>
					element.getAttribute("data-resizable") === "true",
				renderHTML: (attributes) =>
					attributes.resizable ? { "data-resizable": "true" } : {},
			},
		};
	},

	parseHTML() {
		return [{ tag: 'div[data-type="column-layout"]' }];
	},

	renderHTML({ node, HTMLAttributes }) {
		const columns = resolveColumnCount(node.attrs.columns);
		const widths = normalizeWidths(node.attrs.widths, columns);
		return [
			"div",
			mergeAttributes(HTMLAttributes, {
				"data-type": "column-layout",
				class: "editor-column-layout",
				style: `--column-count: ${columns}; grid-template-columns: ${widthsToGridTemplate(widths)}`,
			}),
			0,
		];
	},

	addNodeView() {
		const renderer = SvelteNodeViewRenderer(ColumnLayoutView);
		// Non-resizable (page Diagramação) keeps default DOM from renderHTML.
		return ((props) => {
			if (props.node.attrs.resizable !== true) return null;
			return renderer(props);
		}) as ReturnType<typeof SvelteNodeViewRenderer>;
	},

	addCommands() {
		return {
			insertResizableColumns:
				(partial = {}) =>
				({ editor, tr, dispatch }) => {
					const node = createResizableColumnsNode(editor.schema, partial);
					if (!node) return false;
					if (dispatch) {
						tr.replaceSelectionWith(node).scrollIntoView();
						dispatch(tr);
					}
					return true;
				},

			setColumnWidths:
				(widths) =>
				({ state, tr, dispatch }) => {
					const { $from } = state.selection;
					let depth = $from.depth;
					while (depth > 0) {
						const node = $from.node(depth);
						if (node.type.name === "columnLayout") {
							const columns = resolveColumnCount(
								node.childCount || node.attrs.columns,
							);
							const nextWidths = normalizeWidths(widths, columns);
							if (dispatch) {
								tr.setNodeMarkup($from.before(depth), undefined, {
									...node.attrs,
									columns,
									widths: nextWidths,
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
		columnLayout: {
			insertResizableColumns: (
				partial?: Partial<Pick<ResizableColumnsAttrs, "columns" | "widths">>,
			) => ReturnType;
			setColumnWidths: (widths: number[]) => ReturnType;
		};
	}
}

export { equalWidths };
