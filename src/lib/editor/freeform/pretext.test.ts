import { describe, expect, test } from "bun:test";
import { resolveCanvasFontFromCss } from "./pretext";

describe("resolveCanvasFontFromCss", () => {
	test("falls back when style missing", () => {
		expect(resolveCanvasFontFromCss(null)).toContain("Roboto");
	});

	test("strips system-ui from family", () => {
		const font = resolveCanvasFontFromCss({
			fontStyle: "normal",
			fontWeight: "400",
			fontSize: "15px",
			fontFamily: '"Roboto Variable", system-ui, sans-serif',
		} as CSSStyleDeclaration);
		expect(font).not.toContain("system-ui");
		expect(font).toContain("Roboto Variable");
		expect(font.startsWith("400 15px")).toBe(true);
	});
});
