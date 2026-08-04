import { describe, expect, test } from "bun:test";
import { applyResizeHandle } from "./resizeHandles";
import {
	normalizeRotation,
	rotatedAabb,
	screenDeltaToLocal,
	snapRotation,
} from "./geometry";

describe("applyResizeHandle", () => {
	const origin = { x: 100, y: 100, w: 200, h: 100, zIndex: 1 };

	test("SE grows width and height", () => {
		const next = applyResizeHandle(origin, "se", 20, 10);
		expect(next.x).toBe(100);
		expect(next.y).toBe(100);
		expect(next.w).toBe(220);
		expect(next.h).toBe(110);
	});

	test("N shrinks height keeping south", () => {
		const next = applyResizeHandle(origin, "n", 0, 20);
		expect(next.h).toBe(80);
		expect(next.y).toBe(120);
		expect(next.y + next.h).toBe(origin.y + origin.h);
	});

	test("W shrinks width keeping east", () => {
		const next = applyResizeHandle(origin, "w", 30, 0);
		expect(next.w).toBe(170);
		expect(next.x).toBe(130);
		expect(next.x + next.w).toBe(origin.x + origin.w);
	});
});

describe("rotation helpers", () => {
	test("snapRotation", () => {
		expect(snapRotation(7)).toBe(0);
		expect(snapRotation(8)).toBe(15);
		expect(snapRotation(-7)).toBe(0);
	});

	test("normalizeRotation wraps", () => {
		expect(normalizeRotation(370)).toBe(10);
		expect(normalizeRotation(-190)).toBe(170);
	});

	test("rotatedAabb grows for 45deg square", () => {
		const box = rotatedAabb(0, 0, 100, 100, 45);
		expect(box.w).toBeGreaterThan(100);
		expect(box.h).toBeGreaterThan(100);
	});

	test("screenDeltaToLocal at 90deg", () => {
		const local = screenDeltaToLocal(10, 0, 90);
		expect(local.dx).toBeCloseTo(0, 5);
		expect(local.dy).toBeCloseTo(-10, 5);
	});
});
