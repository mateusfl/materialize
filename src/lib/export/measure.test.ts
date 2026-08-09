import { describe, expect, test } from "bun:test";
import { measureTextContentHeights } from "./measure";

const glyphRun = (frame: string, y: number, size = 10.5) => ({
	type: "glyphs",
	font: 0,
	size,
	x: 51,
	y,
	source: { page: 0, frame, story: null, block: null, inline: null, offset: null },
});

function displayList(overrides?: {
	frames?: object[];
	items?: object[];
}): string {
	return JSON.stringify({
		version: 1,
		fonts: [{ id: 0, family: "corpo", weight: 400, descender: -0.25 }],
		pages: [
			{
				index: 0,
				frames: overrides?.frames ?? [
					{ id: "f-1", rect: { x: 51, y: 90, w: 493, h: 100 }, overset: false },
				],
				items: overrides?.items ?? [
					{
						type: "group",
						transform: null,
						items: [glyphRun("f-1", 102), glyphRun("f-1", 117)],
					},
				],
			},
		],
		diagnostics: [],
	});
}

describe("measureTextContentHeights", () => {
	test("content height = last baseline + descender minus frame top", () => {
		const heights = measureTextContentHeights(displayList());
		// baseline 117 + 10.5 * 0.25 descender − frame top 90 ≈ 29.6pt
		expect(heights.get("f-1")).toBeCloseTo(117 + 10.5 * 0.25 - 90, 1);
	});

	test("group transforms shift glyph coordinates", () => {
		const heights = measureTextContentHeights(
			displayList({
				items: [
					{
						type: "group",
						transform: [1, 0, 0, 1, 0, 20],
						items: [glyphRun("f-1", 102)],
					},
				],
			}),
		);
		expect(heights.get("f-1")).toBeCloseTo(122 + 10.5 * 0.25 - 90, 1);
	});

	test("overset frames grow by the overset factor instead of clipping", () => {
		const heights = measureTextContentHeights(
			displayList({
				frames: [
					{ id: "f-1", rect: { x: 51, y: 90, w: 493, h: 100 }, overset: true },
				],
			}),
		);
		expect(heights.get("f-1")).toBeCloseTo(125, 1);
	});

	test("line items contribute their stroke extent", () => {
		const heights = measureTextContentHeights(
			displayList({
				items: [
					{
						type: "line",
						x1: 51,
						y1: 140,
						x2: 544,
						y2: 140,
						stroke: { color: "#94a3b8", width: 1 },
						source: { page: 0, frame: "f-1" },
					},
				],
			}),
		);
		expect(heights.get("f-1")).toBeCloseTo(140.5 - 90, 1);
	});
});
