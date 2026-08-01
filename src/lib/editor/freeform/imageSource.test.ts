import { describe, expect, test } from "bun:test";
import {
	fitFreeformImageSize,
	isUsableImageSrc,
} from "./imageSource";

describe("isUsableImageSrc", () => {
	test("accepts http(s) and data image urls", () => {
		expect(isUsableImageSrc("https://example.com/a.png")).toBe(true);
		expect(isUsableImageSrc("http://localhost/a.jpg")).toBe(true);
		expect(isUsableImageSrc("data:image/png;base64,aaa")).toBe(true);
	});

	test("rejects empty and non-image schemes", () => {
		expect(isUsableImageSrc("")).toBe(false);
		expect(isUsableImageSrc("ftp://x/a.png")).toBe(false);
		expect(isUsableImageSrc("data:text/plain,hi")).toBe(false);
		expect(isUsableImageSrc("not a url")).toBe(false);
	});
});

describe("fitFreeformImageSize", () => {
	test("keeps small images", () => {
		expect(fitFreeformImageSize(200, 100)).toEqual({ w: 200, h: 100 });
	});

	test("scales down large images", () => {
		const size = fitFreeformImageSize(2000, 1000, 420, 320);
		expect(size.w).toBeLessThanOrEqual(420);
		expect(size.h).toBeLessThanOrEqual(320);
		expect(size.w / size.h).toBeCloseTo(2, 1);
	});
});
