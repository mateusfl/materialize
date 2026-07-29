import { describe, expect, test } from "bun:test";
import {
	BLOCK_CONFIG_SCHEMAS,
	readBlockConfig,
	validateBlockConfig,
	writeBlockConfig,
} from "./index";

describe("blockConfig round-trip", () => {
	test("figure attrs round-trip through read/write", () => {
		const attrs = {
			src: "https://example.com/a.png",
			alt: "Diagrama",
			caption: "Figura 1",
		};
		const values = readBlockConfig("figure", attrs);
		expect(values).toEqual(attrs);
		expect(writeBlockConfig("figure", values)).toEqual(attrs);
	});

	test("figure missing attrs use schema defaults", () => {
		const values = readBlockConfig("figure", {});
		expect(values).toEqual({ src: "", alt: "", caption: "" });
	});

	test("callout invalid variant falls back to default", () => {
		const values = readBlockConfig("callout", {
			variant: "not-a-variant",
			title: "Custom",
		});
		expect(values.variant).toBe("conceituacao");
		expect(values.title).toBe("Custom");
	});

	test("callout empty title writes null for TipTap", () => {
		const attrs = writeBlockConfig("callout", {
			variant: "dica",
			title: "   ",
		});
		expect(attrs).toEqual({ variant: "dica", title: null });
	});

	test("figure requires alt", () => {
		const result = validateBlockConfig(BLOCK_CONFIG_SCHEMAS.figure, {
			src: "x",
			alt: "  ",
			caption: "",
		});
		expect(result.ok).toBe(false);
		expect(result.errors.alt).toBeTruthy();
	});

	test("schemas exist for figure and callout", () => {
		expect(BLOCK_CONFIG_SCHEMAS.figure.nodeType).toBe("figure");
		expect(BLOCK_CONFIG_SCHEMAS.callout.nodeType).toBe("callout");
	});
});
