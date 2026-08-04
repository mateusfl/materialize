import { describe, expect, test } from "bun:test";
import { Schema } from "@tiptap/pm/model";
import { buildDocumentOutline } from "./buildDocumentOutline";
import { labelForPage, truncateLabel } from "./labels";

const schema = new Schema({
	nodes: {
		doc: { content: "page+" },
		page: {
			content: "(block | freeformBlock)+",
			attrs: { mode: { default: "flow" } },
		},
		paragraph: { group: "block", content: "inline*" },
		heading: {
			group: "block",
			content: "inline*",
			attrs: { level: { default: 1 } },
		},
		columnLayout: { group: "block", content: "column+" },
		column: { content: "block+" },
		freeformBlock: {
			atom: true,
			group: "block",
			attrs: {
				kind: { default: "text" },
				text: { default: "" },
				alt: { default: "" },
			},
		},
		text: { group: "inline" },
	},
});

describe("labels", () => {
	test("truncateLabel", () => {
		expect(truncateLabel("oi")).toBe("oi");
		expect(truncateLabel("a".repeat(50)).endsWith("…")).toBe(true);
	});

	test("labelForPage marks freeform", () => {
		expect(labelForPage(2, "flow")).toBe("Página 2");
		expect(labelForPage(1, "freeform")).toBe("Página 1 (livre)");
	});
});

describe("buildDocumentOutline", () => {
	test("lists multiple pages in order", () => {
		const doc = schema.node("doc", null, [
			schema.node("page", { mode: "flow" }, [
				schema.node("paragraph", null, [schema.text("A")]),
			]),
			schema.node("page", { mode: "freeform" }, [
				schema.node("freeformBlock", {
					kind: "text",
					text: "Sticky note",
				}),
			]),
		]);
		const outline = buildDocumentOutline(doc);
		expect(outline).toHaveLength(2);
		expect(outline[0]!.kind).toBe("page");
		expect(outline[0]!.label).toBe("Página 1");
		expect(outline[1]!.label).toBe("Página 2 (livre)");
		expect(outline[1]!.children?.[0]?.label).toBe("Sticky note");
	});

	test("expands columnLayout as branch with nested leaves", () => {
		const doc = schema.node("doc", null, [
			schema.node("page", { mode: "flow" }, [
				schema.node("columnLayout", null, [
					schema.node("column", null, [
						schema.node("paragraph", null, [
							schema.text("Coluna esquerda"),
						]),
					]),
					schema.node("column", null, [
						schema.node("heading", { level: 2 }, [
							schema.text("Direita"),
						]),
					]),
				]),
			]),
		]);
		const outline = buildDocumentOutline(doc);
		const columns = outline[0]!.children?.[0];
		expect(columns?.kind).toBe("branch");
		expect(columns?.typeName).toBe("columnLayout");
		expect(columns?.label).toBe("Colunas");
		expect(columns?.children).toHaveLength(2);
		expect(columns?.children?.[0]?.kind).toBe("branch");
		expect(columns?.children?.[0]?.children?.[0]?.label).toBe(
			"Coluna esquerda",
		);
		expect(columns?.children?.[1]?.children?.[0]?.label).toContain(
			"Direita",
		);
	});

	test("freeform image leaf uses alt", () => {
		const doc = schema.node("doc", null, [
			schema.node("page", { mode: "freeform" }, [
				schema.node("freeformBlock", {
					kind: "image",
					alt: "Mapa do Brasil",
				}),
			]),
		]);
		const leaf = buildDocumentOutline(doc)[0]!.children?.[0];
		expect(leaf?.kind).toBe("leaf");
		expect(leaf?.label).toBe("Mapa do Brasil");
	});

	test("page pos is absolute offset of the page node", () => {
		const doc = schema.node("doc", null, [
			schema.node("page", { mode: "flow" }, [
				schema.node("paragraph", null, [schema.text("x")]),
			]),
			schema.node("page", { mode: "flow" }, [
				schema.node("paragraph", null, [schema.text("y")]),
			]),
		]);
		const outline = buildDocumentOutline(doc);
		expect(outline[0]!.pos).toBe(0);
		expect(outline[1]!.pos).toBe(doc.child(0).nodeSize);
	});
});
