import { describe, expect, test } from "bun:test";
import {
	activityChrome,
	asideChrome,
	calloutChrome,
	chromeFromClassName,
} from "./blockChrome";

describe("blockChrome", () => {
	test("callout conceituacao has fill and left border only (all four sides explicit)", () => {
		const chrome = calloutChrome("conceituacao");
		expect(chrome.fill).toBe("#f0fdf4");
		expect(chrome.border?.color).toBe("#16a34a");
		expect(chrome.border?.sides).toEqual({
			top: false,
			right: false,
			bottom: false,
			left: true,
		});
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

	test("aside chrome matches editor lateral wash", () => {
		const chrome = asideChrome();
		expect(chrome.fill).toBe("#faf5ff");
		expect(chrome.border?.color).toBe("#9333ea");
		expect(chrome.border?.sides).toEqual({
			top: true,
			right: false,
			bottom: false,
			left: false,
		});
	});

	test("chromeFromClassName respects rounded-full", () => {
		const className =
			"bg-amber-50 border-4 border-orange-500 rounded-full pt-3 pr-4 pb-3 pl-4";
		const chrome = chromeFromClassName(className, calloutChrome("atencao"));
		expect(chrome.fill).toBe("#fffbeb");
		expect(chrome.border?.sides).toEqual({
			top: true,
			right: true,
			bottom: true,
			left: true,
		});
		expect(chrome.radiusMm).toBeGreaterThan(100);
	});
});
