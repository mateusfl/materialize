import { describe, expect, test } from "bun:test";
import {
	carveTextLineSlots,
	getRectIntervalsForBand,
	pickWidestSlot,
	type Interval,
} from "./bandCarve";

describe("getRectIntervalsForBand", () => {
	test("skips rects outside the band", () => {
		const intervals = getRectIntervalsForBand(
			[{ x: 10, y: 100, width: 50, height: 40 }],
			0,
			20,
			0,
			0,
		);
		expect(intervals).toEqual([]);
	});

	test("includes intersecting rect with padding", () => {
		const intervals = getRectIntervalsForBand(
			[{ x: 100, y: 50, width: 80, height: 40 }],
			60,
			80,
			8,
			4,
		);
		expect(intervals).toEqual([{ left: 92, right: 188 }]);
	});

	test("vertical padding expands hit band", () => {
		const intervals = getRectIntervalsForBand(
			[{ x: 0, y: 40, width: 20, height: 10 }],
			30,
			35,
			0,
			8,
		);
		expect(intervals).toHaveLength(1);
	});
});

describe("carveTextLineSlots", () => {
	test("carves a hole in the middle", () => {
		const slots = carveTextLineSlots(
			{ left: 80, right: 420 },
			[{ left: 200, right: 310 }],
		);
		expect(slots).toEqual([
			{ left: 80, right: 200 },
			{ left: 310, right: 420 },
		]);
	});

	test("discards narrow slivers", () => {
		const slots = carveTextLineSlots(
			{ left: 0, right: 100 },
			[{ left: 10, right: 95 }],
		);
		expect(slots).toEqual([]);
	});

	test("no blocked intervals returns base", () => {
		const base: Interval = { left: 0, right: 200 };
		expect(carveTextLineSlots(base, [])).toEqual([base]);
	});

	test("multiple obstacles", () => {
		const slots = carveTextLineSlots(
			{ left: 0, right: 300 },
			[
				{ left: 40, right: 80 },
				{ left: 160, right: 200 },
			],
		);
		expect(slots).toEqual([
			{ left: 0, right: 40 },
			{ left: 80, right: 160 },
			{ left: 200, right: 300 },
		]);
	});
});

describe("pickWidestSlot", () => {
	test("returns null for empty", () => {
		expect(pickWidestSlot([])).toBeNull();
	});

	test("picks widest", () => {
		const slot = pickWidestSlot([
			{ left: 0, right: 40 },
			{ left: 50, right: 200 },
			{ left: 210, right: 250 },
		]);
		expect(slot).toEqual({ left: 50, right: 200 });
	});

	test("prefers left on equal width", () => {
		const slot = pickWidestSlot([
			{ left: 100, right: 200 },
			{ left: 0, right: 100 },
		]);
		expect(slot).toEqual({ left: 0, right: 100 });
	});
});
