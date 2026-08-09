import { describe, expect, test } from "bun:test";
import {
	createImageBox,
	createIrDocument,
	createIrPage,
	createTextBox,
	paragraphBlock,
	rectMm,
} from "./factories";
import { mmToPt } from "$lib/export/units";
import { calloutChrome } from "./blockChrome";
import { lowerIrToDiagramador } from "./lower";

describe("lowerIrToDiagramador", () => {
	test("maps text/image boxes and chrome L/C/R frames", () => {
		const ir = createIrDocument({
			pages: [
				createIrPage({
					id: "page-1",
					marginMm: { top: 5, right: 5, bottom: 10, left: 5 },
					header: { left: "Esq", right: "1" },
					footer: { center: "Rodapé" },
					boxes: [
						createTextBox({
							id: "flow-1",
							rect: rectMm(5, 17, 200, 40),
							blocks: [paragraphBlock("Corpo")],
							overflow: "clip",
						}),
						createImageBox({
							id: "img-1",
							rect: rectMm(5, 60, 80, 50),
							src: "https://cdn.example/x.png",
						}),
					],
				}),
			],
		});

		const doc = lowerIrToDiagramador(ir);
		expect(doc.page.size).toBe("A4");
		expect(doc.pages).toHaveLength(1);
		const frames = doc.pages[0]!.frames;
		const ids = frames.map((f) => f.id);
		expect(ids).toContain("header-1-left");
		expect(ids).toContain("header-1-right");
		expect(ids).toContain("footer-1-center");
		expect(ids).toContain("flow-1");
		expect(ids).toContain("img-1");

		const text = frames.find((f) => f.id === "flow-1");
		expect(text?.type).toBe("text");
		if (text?.type === "text") {
			expect(text.overflow).toBe("clip");
			expect(text.rect[0]).toBe("5mm");
			expect(text.blocks[0]?.type).toBe("paragraph");
		}

		const image = frames.find((f) => f.id === "img-1");
		expect(image?.type).toBe("image");
		if (image?.type === "image") {
			expect(image.src).toBe("https://cdn.example/x.png");
		}

		const headerLeft = frames.find((f) => f.id === "header-1-left");
		expect(headerLeft?.type).toBe("text");
		if (headerLeft?.type === "text") {
			const block = headerLeft.blocks[0];
			expect(block?.type).toBe("paragraph");
			if (block?.type === "paragraph" && Array.isArray(block.content)) {
				expect(block.content[0]?.text).toBe("Esq");
			}
		}
	});

	test("maps text box chrome to frame fill and border", () => {
		const chrome = calloutChrome("conceituacao");
		const ir = createIrDocument({
			pages: [
				createIrPage({
					id: "page-1",
					boxes: [
						createTextBox({
							id: "panel-1",
							rect: rectMm(5, 20, 180, 40),
							blocks: [paragraphBlock("Callout")],
							chrome,
							overflow: "clip",
						}),
					],
				}),
			],
		});

		const doc = lowerIrToDiagramador(ir);
		const frame = doc.pages[0]!.frames.find((f) => f.id === "panel-1");
		expect(frame?.type).toBe("text");
		if (frame?.type === "text") {
			expect(frame.fill).toBe("#f0fdf4");
			// Partial + radius → accent bar shape, not border.sides on the text frame.
			expect(frame.border).toBeUndefined();
			expect(frame.radius).toBeCloseTo(mmToPt(chrome.radiusMm!));
			const accent = doc.pages[0]!.frames.find((f) => f.id === "panel-1-edge-l");
			expect(accent?.type).toBe("shape");
			if (accent?.type === "shape") {
				expect(accent.fill).toBe("#16a34a");
			}
		}
	});
});
