import { describe, expect, test } from "bun:test";
import {
	MIN_FRACTION,
	applyGutterDelta,
	equalWidths,
	isValidWidths,
	normalizeWidths,
	widthsToGridTemplate,
} from "./columnWidths";

describe("equalWidths", () => {
	test("2 columns", () => {
		expect(equalWidths(2)).toEqual([0.5, 0.5]);
	});

	test("3 columns", () => {
		expect(equalWidths(3)).toEqual([1 / 3, 1 / 3, 1 / 3]);
	});
});

describe("normalizeWidths", () => {
	test("keeps valid asymmetric widths", () => {
		expect(normalizeWidths([0.25, 0.75], 2)).toEqual([0.25, 0.75]);
	});

	test("invalid length falls back to equal", () => {
		expect(normalizeWidths([0.5, 0.5], 3)).toEqual(equalWidths(3));
	});

	test("non-positive falls back to equal", () => {
		expect(normalizeWidths([0, 1], 2)).toEqual(equalWidths(2));
	});

	test("bad sum falls back to equal", () => {
		expect(normalizeWidths([0.2, 0.2], 2)).toEqual(equalWidths(2));
	});
});

describe("applyGutterDelta", () => {
	test("grows left column and shrinks right", () => {
		const next = applyGutterDelta([0.5, 0.5], 0, 0.1);
		expect(next[0]).toBeCloseTo(0.6, 5);
		expect(next[1]).toBeCloseTo(0.4, 5);
	});

	test("clamps to MIN_FRACTION", () => {
		const next = applyGutterDelta([0.5, 0.5], 0, -1);
		expect(next[0]).toBeCloseTo(MIN_FRACTION, 5);
		expect(next[1]).toBeCloseTo(1 - MIN_FRACTION, 5);
	});

	test("leaves other columns unchanged for 3-col middle gutter", () => {
		const start = [0.2, 0.5, 0.3];
		const next = applyGutterDelta(start, 1, 0.05);
		expect(next[0]).toBeCloseTo(0.2, 5);
		expect(next[1] + next[2]).toBeCloseTo(0.8, 5);
		expect(next[1]).toBeGreaterThan(start[1]);
	});
});

describe("isValidWidths / widthsToGridTemplate", () => {
	test("isValidWidths", () => {
		expect(isValidWidths([0.25, 0.75], 2)).toBe(true);
		expect(isValidWidths([0.5], 2)).toBe(false);
	});

	test("grid template", () => {
		expect(widthsToGridTemplate([0.25, 0.75])).toBe(
			"minmax(0, 0.25fr) minmax(0, 0.75fr)",
		);
	});
});
