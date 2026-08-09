import { describe, expect, test } from "bun:test";
import { calloutChrome, activityChrome } from "./blockChrome";

describe("blockChrome", () => {
	test("callout conceituacao has fill and left border only", () => {
		const chrome = calloutChrome("conceituacao");
		expect(chrome.fill).toBe("#f0fdf4");
		expect(chrome.border?.color).toBe("#16a34a");
		expect(chrome.border?.sides).toEqual({ left: true });
		expect(chrome.border?.sides?.top).toBeUndefined();
	});

	test("activity has fill and all-side border", () => {
		const chrome = activityChrome();
		expect(chrome.fill).toBe("#eef2ff");
		expect(chrome.border?.color).toBe("#6366f1");
		expect(chrome.border?.sides).toEqual({
			top: true,
			right: true,
			bottom: true,
			left: true,
		});
	});
});
