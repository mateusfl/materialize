import { describe, expect, test } from "bun:test";
import { DEFAULT_FREEFORM_TYPOGRAPHY } from "./geometry";
import {
	fontFromTypography,
	lineHeightFromFontSize,
	resolveCanvasFontFromCss,
} from "./pretext";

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

describe("typography font helpers", () => {
	test("fontFromTypography builds canvas font string", () => {
		const font = fontFromTypography({
			...DEFAULT_FREEFORM_TYPOGRAPHY,
			fontSize: 18,
			fontWeight: "700",
			fontStyle: "italic",
		});
		expect(font).toContain("italic");
		expect(font).toContain("700");
		expect(font).toContain("18px");
	});

	test("lineHeightFromFontSize uses 1.375×", () => {
		expect(lineHeightFromFontSize(16)).toBe(22);
	});
});
