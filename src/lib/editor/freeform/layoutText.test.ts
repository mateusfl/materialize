import { describe, expect, test } from "bun:test";
import type { LayoutCursor } from "@chenglou/pretext";
import {
	layoutFreeformText,
	toLocalLines,
	type LayoutEngine,
} from "./layoutText";
import { WRAP_IMAGE_PADDING_X } from "./pretext";

/** Fixed-width stub so tests run without OffscreenCanvas / DOM canvas. */
function fixedWidthEngine(charWidth = 10): LayoutEngine {
	type Prep = { chars: string[] };
	return {
		prepare(text: string) {
			return { chars: [...text] } satisfies Prep;
		},
		layoutNextLine(prepared, cursor: LayoutCursor, maxWidth: number) {
			const chars = (prepared as Prep).chars;
			let i = cursor.graphemeIndex;
			if (i >= chars.length) return null;
			// Skip leading spaces only when not at start of text stream segment.
			while (i < chars.length && chars[i] === " " && i > cursor.graphemeIndex) {
				i += 1;
			}
			if (i >= chars.length) return null;
			const maxChars = Math.max(1, Math.floor(maxWidth / charWidth));
			const end = Math.min(chars.length, i + maxChars);
			const slice = chars.slice(i, end).join("");
			if (!slice) return null;
			return {
				text: slice,
				width: slice.length * charWidth,
				end: { segmentIndex: 0, graphemeIndex: end },
			};
		},
	};
}

describe("layoutFreeformText", () => {
	test("column layout without obstacles", () => {
		const result = layoutFreeformText(
			"Hello world from freeform layout engine stub",
			{ x: 40, y: 60, w: 200, h: 80 },
			[],
			{ engine: fixedWidthEngine(10), lineHeight: 20 },
		);
		expect(result.lines.length).toBeGreaterThan(1);
		expect(result.lines.every((line) => line.x >= 40)).toBe(true);
		expect(result.suggestedH).toBeGreaterThanOrEqual(32);
	});

	test("wraps around an intersecting image", () => {
		const text = "AAAAAAAAAA BBBBBBBBBB CCCCCCCCCC DDDDDDDDDD EEEEEEEEEE";
		const block = { x: 50, y: 50, w: 320, h: 200 };
		const image = { x: 140, y: 70, width: 120, height: 80 };
		const withImage = layoutFreeformText(text, block, [image], {
			engine: fixedWidthEngine(10),
			lineHeight: 20,
			imagePaddingX: WRAP_IMAGE_PADDING_X,
			imagePaddingY: 4,
		});
		const without = layoutFreeformText(text, block, [], {
			engine: fixedWidthEngine(10),
			lineHeight: 20,
		});

		expect(withImage.lines.length).toBeGreaterThan(0);
		const pad = WRAP_IMAGE_PADDING_X;
		const blockedLeft = image.x - pad;
		const blockedRight = image.x + image.width + pad;
		const midBandLines = withImage.lines.filter(
			(line) => line.y >= 70 && line.y < 70 + 80,
		);
		expect(midBandLines.length).toBeGreaterThan(0);
		for (const line of midBandLines) {
			const lineRight = line.x + line.width;
			const overlapsPadded =
				line.x < blockedRight && lineRight > blockedLeft;
			expect(overlapsPadded).toBe(false);
		}
		expect(withImage.suggestedH).toBeGreaterThanOrEqual(without.suggestedH);
	});

	test("empty text yields min height", () => {
		const result = layoutFreeformText(
			"   ",
			{ x: 0, y: 0, w: 200, h: 80 },
			[],
			{ engine: fixedWidthEngine() },
		);
		expect(result.lines).toEqual([]);
		expect(result.suggestedH).toBe(32);
	});

	test("toLocalLines subtracts block origin", () => {
		const local = toLocalLines(
			[
				{
					x: 100,
					y: 80,
					width: 40,
					slotWidth: 100,
					slotLeft: 100,
					text: "hi",
				},
			],
			40,
			60,
		);
		expect(local[0]).toEqual({
			x: 60,
			y: 20,
			width: 40,
			slotWidth: 100,
			slotLeft: 60,
			text: "hi",
		});
	});
});
