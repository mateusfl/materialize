import { describe, expect, test } from "bun:test";
import {
	getPolygonIntervalForBand,
	transformWrapPoints,
	type Point,
} from "./wrapHull";

describe("transformWrapPoints", () => {
	test("maps unit square without rotation", () => {
		const pts: Point[] = [
			{ x: 0, y: 0 },
			{ x: 1, y: 0 },
			{ x: 1, y: 1 },
			{ x: 0, y: 1 },
		];
		const out = transformWrapPoints(pts, { x: 10, y: 20, width: 100, height: 50 }, 0);
		expect(out[0]).toEqual({ x: 10, y: 20 });
		expect(out[2]).toEqual({ x: 110, y: 70 });
	});
});

describe("getPolygonIntervalForBand", () => {
	test("axis-aligned diamond / square blocks band", () => {
		const square: Point[] = [
			{ x: 100, y: 100 },
			{ x: 200, y: 100 },
			{ x: 200, y: 200 },
			{ x: 100, y: 200 },
		];
		const interval = getPolygonIntervalForBand(square, 140, 160, 0, 0);
		expect(interval).not.toBeNull();
		expect(interval!.left).toBeCloseTo(100, 0);
		expect(interval!.right).toBeCloseTo(200, 0);
	});

	test("returns null when band misses polygon", () => {
		const square: Point[] = [
			{ x: 100, y: 100 },
			{ x: 200, y: 100 },
			{ x: 200, y: 200 },
			{ x: 100, y: 200 },
		];
		expect(getPolygonIntervalForBand(square, 300, 320, 0, 0)).toBeNull();
	});
});
