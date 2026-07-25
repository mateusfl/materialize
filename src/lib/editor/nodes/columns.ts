import { mergeAttributes, Node } from "@tiptap/core";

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
					return value === 3 ? 3 : 2;
				},
				renderHTML: (attributes) => ({
					"data-columns": String(attributes.columns === 3 ? 3 : 2),
				}),
			},
		};
	},

	parseHTML() {
		return [{ tag: 'div[data-type="column-layout"]' }];
	},

	renderHTML({ node, HTMLAttributes }) {
		const columns = node.attrs.columns === 3 ? 3 : 2;
		return [
			"div",
			mergeAttributes(HTMLAttributes, {
				"data-type": "column-layout",
				class: "editor-column-layout",
				style: `--column-count: ${columns}`,
			}),
			0,
		];
	},
});
