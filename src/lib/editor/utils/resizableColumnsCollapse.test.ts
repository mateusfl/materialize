import { describe, expect, test } from "bun:test";
import { Schema } from "@tiptap/pm/model";
import {
	isColumnEffectivelyEmpty,
	replacementAfterEmptyingColumn,
} from "./resizableColumnsCollapse";
import { equalWidths } from "./columnWidths";

const schema = new Schema({
	nodes: {
		doc: { content: "block+" },
		text: { group: "inline" },
		paragraph: {
			group: "block",
			content: "inline*",
			toDOM: () => ["p", 0],
		},
		column: {
			content: "block+",
			toDOM: () => ["div", { "data-type": "column" }, 0],
		},
		columnLayout: {
			group: "block",
			content: "column{2,3}",
			attrs: {
				columns: { default: 2 },
				widths: { default: null },
				resizable: { default: false },
			},
			toDOM: () => ["div", { "data-type": "column-layout" }, 0],
		},
	},
});

function textParagraph(text: string) {
	return schema.nodes.paragraph.create(null, schema.text(text));
}

function emptyParagraph() {
	return schema.nodes.paragraph.create();
}

function columnWith(...blocks: ReturnType<typeof textParagraph>[]) {
	return schema.nodes.column.create(null, blocks);
}

describe("isColumnEffectivelyEmpty", () => {
	test("empty paragraph only", () => {
		expect(isColumnEffectivelyEmpty(columnWith(emptyParagraph()))).toBe(true);
	});

	test("with text", () => {
		expect(isColumnEffectivelyEmpty(columnWith(textParagraph("oi")))).toBe(
			false,
		);
	});
});

describe("replacementAfterEmptyingColumn", () => {
	test("emptying left keeps right as flat blocks", () => {
		const layout = schema.nodes.columnLayout.create(
			{ columns: 2, widths: equalWidths(2), resizable: true },
			[
				columnWith(textParagraph("esquerda")),
				columnWith(textParagraph("direita"), textParagraph("mais")),
			],
		);
		const replacement = replacementAfterEmptyingColumn(schema, layout, 0);
		expect(replacement.childCount).toBe(2);
		expect(replacement.child(0).textContent).toBe("direita");
		expect(replacement.child(1).textContent).toBe("mais");
	});

	test("emptying right keeps left as flat blocks", () => {
		const layout = schema.nodes.columnLayout.create(
			{ columns: 2, widths: equalWidths(2), resizable: true },
			[
				columnWith(textParagraph("esquerda")),
				columnWith(textParagraph("direita")),
			],
		);
		const replacement = replacementAfterEmptyingColumn(schema, layout, 1);
		expect(replacement.childCount).toBe(1);
		expect(replacement.child(0).textContent).toBe("esquerda");
	});

	test("3-col emptying one keeps two columns", () => {
		const layout = schema.nodes.columnLayout.create(
			{ columns: 3, widths: equalWidths(3), resizable: true },
			[
				columnWith(textParagraph("a")),
				columnWith(textParagraph("b")),
				columnWith(textParagraph("c")),
			],
		);
		const replacement = replacementAfterEmptyingColumn(schema, layout, 1);
		expect(replacement.childCount).toBe(1);
		const next = replacement.child(0);
		expect(next.type.name).toBe("columnLayout");
		expect(next.childCount).toBe(2);
		expect(next.attrs.resizable).toBe(true);
		expect(next.child(0).textContent).toBe("a");
		expect(next.child(1).textContent).toBe("c");
	});
});
