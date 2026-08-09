import { describe, expect, test } from "bun:test";
import {
	createDiagnostic,
	createImageBox,
	createIrDocument,
	createIrPage,
	createTextBox,
	nextIrBoxId,
	paragraphBlock,
	rectMm,
	resetIrIdSequence,
} from "./factories";
import { IR_A4_HEIGHT_MM, IR_A4_WIDTH_MM, IR_SCHEMA_VERSION } from "./types";

describe("IR factories", () => {
	test("createIrDocument stamps schemaVersion 1 and A4 pages", () => {
		resetIrIdSequence();
		const page = createIrPage({
			id: "page-1",
			boxes: [
				createTextBox({
					id: nextIrBoxId(),
					rect: rectMm(20, 40, 170, 30),
					blocks: [paragraphBlock("Olá")],
				}),
			],
		});
		const doc = createIrDocument({ pages: [page] });
		expect(doc.schemaVersion).toBe(IR_SCHEMA_VERSION);
		expect(doc.pages).toHaveLength(1);
		expect(doc.pages[0]!.widthMm).toBe(IR_A4_WIDTH_MM);
		expect(doc.pages[0]!.heightMm).toBe(IR_A4_HEIGHT_MM);
		expect(doc.pages[0]!.marginMm.top).toBe(5);
	});

	test("text and image boxes are discriminated by kind", () => {
		const text = createTextBox({
			id: "t1",
			rect: rectMm(0, 0, 10, 10),
			blocks: [paragraphBlock("x")],
		});
		const image = createImageBox({
			id: "i1",
			rect: rectMm(0, 0, 40, 30),
			src: "https://example.com/a.png",
			alt: "figura",
		});
		expect(text.kind).toBe("text");
		expect(image.kind).toBe("image");
		if (text.kind === "text") {
			expect(text.blocks[0]!.type).toBe("paragraph");
		}
		if (image.kind === "image") {
			expect(image.src).toContain("example.com");
			expect(image.alt).toBe("figura");
		}
	});

	test("diagnostics omit targetId when absent", () => {
		const d = createDiagnostic("warning", "overflow", "mancha cheia");
		expect(d.targetId).toBeUndefined();
		expect(d.level).toBe("warning");
		expect(createDiagnostic("error", "x", "y", "b-1").targetId).toBe("b-1");
	});
});
