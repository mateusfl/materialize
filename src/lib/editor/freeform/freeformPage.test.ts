import { describe, expect, test } from "bun:test";
import { Schema } from "@tiptap/pm/model";
import { normalizePageMode } from "./geometry";

const schema = new Schema({
	nodes: {
		doc: { content: "page+" },
		page: {
			content: "freeformBlock+ | block+",
			attrs: { mode: { default: "flow" } },
		},
		paragraph: { group: "block", content: "inline*" },
		freeformBlock: {
			atom: true,
			attrs: {
				kind: { default: "text" },
				x: { default: 48 },
				y: { default: 64 },
				w: { default: 280 },
				h: { default: 80 },
				zIndex: { default: 1 },
				text: { default: "" },
				src: { default: "" },
				alt: { default: "" },
			},
		},
		text: { group: "inline" },
	},
});

describe("freeform page schema (atom text/image)", () => {
	test("legacy page without mode loads as flow", () => {
		const doc = schema.node("doc", null, [
			schema.node("page", null, [
				schema.node("paragraph", null, [schema.text("Oi")]),
			]),
		]);
		expect(normalizePageMode(doc.child(0).attrs.mode)).toBe("flow");
	});

	test("text object round-trips attrs", () => {
		const doc = schema.node("doc", null, [
			schema.node("page", { mode: "freeform" }, [
				schema.node("freeformBlock", {
					kind: "text",
					x: -40,
					y: 120,
					w: 200,
					h: 90,
					zIndex: 2,
					text: "Sticky",
				}),
			]),
		]);
		const block = doc.child(0).child(0);
		expect(block.attrs.kind).toBe("text");
		expect(block.attrs.x).toBe(-40);
		expect(block.attrs.text).toBe("Sticky");
		expect(block.childCount).toBe(0);

		const again = schema.nodeFromJSON(doc.toJSON());
		expect(again.child(0).child(0).attrs.text).toBe("Sticky");
	});

	test("image object round-trips src", () => {
		const doc = schema.node("doc", null, [
			schema.node("page", { mode: "freeform" }, [
				schema.node("freeformBlock", {
					kind: "image",
					x: 10,
					y: 20,
					w: 240,
					h: 160,
					src: "https://example.com/a.png",
					alt: "A",
				}),
			]),
		]);
		const block = doc.child(0).child(0);
		expect(block.attrs.kind).toBe("image");
		expect(block.attrs.src).toBe("https://example.com/a.png");
	});

	test("freeform page cannot mix paragraph with freeformBlock", () => {
		expect(() =>
			schema.node("page", { mode: "freeform" }, [
				schema.node("paragraph", null, [schema.text("leak")]),
				schema.node("freeformBlock", { kind: "text", text: "ok" }),
			]),
		).toThrow();
	});

	test("page may be freeformBlock+ or block+, but not both", () => {
		const freeOnly = schema.node("page", { mode: "freeform" }, [
			schema.node("freeformBlock", { kind: "text", text: "ok" }),
		]);
		expect(freeOnly.childCount).toBe(1);

		const flowOnly = schema.node("page", { mode: "flow" }, [
			schema.node("paragraph", null, [schema.text("oi")]),
		]);
		expect(flowOnly.childCount).toBe(1);
	});
});
