import { describe, expect, test } from "bun:test";
import {
	isFullyOutsidePage,
	normalizeFreeformGeom,
	normalizeFreeformKind,
	normalizePageMode,
} from "./geometry";

describe("normalizePageMode", () => {
	test("defaults to flow", () => {
		expect(normalizePageMode(undefined)).toBe("flow");
		expect(normalizePageMode("freeform")).toBe("freeform");
	});
});

describe("normalizeFreeformKind", () => {
	test("defaults to text", () => {
		expect(normalizeFreeformKind(undefined)).toBe("text");
		expect(normalizeFreeformKind("image")).toBe("image");
	});
});

describe("isFullyOutsidePage", () => {
	const W = 794;
	const H = 1123;

	test("partial overhang stays", () => {
		expect(isFullyOutsidePage(-40, 100, 80, 50, W, H)).toBe(false);
	});

	test("fully outside", () => {
		expect(isFullyOutsidePage(-200, 0, 50, 50, W, H)).toBe(true);
	});
});

describe("normalizeFreeformGeom", () => {
	test("keeps negative x/y", () => {
		const g = normalizeFreeformGeom({ x: -40, y: -10, w: 100, h: 80 });
		expect(g.x).toBe(-40);
		expect(g.y).toBe(-10);
	});
});
