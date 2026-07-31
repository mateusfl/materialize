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
			className: "bg-indigo-50 rounded-md",
		};
		const values = readBlockConfig("figure", attrs);
		expect(values).toEqual(attrs);
		expect(writeBlockConfig("figure", values)).toEqual(attrs);
	});

	test("figure missing attrs use schema defaults", () => {
		const values = readBlockConfig("figure", {});
		expect(values).toEqual({ src: "", alt: "", caption: "", className: "" });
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
			className: "",
		});
		expect(attrs).toEqual({ variant: "dica", title: null, className: "" });
	});

	test("figure requires alt", () => {
		const result = validateBlockConfig(BLOCK_CONFIG_SCHEMAS.figure, {
			src: "x",
			alt: "  ",
			caption: "",
			className: "",
		});
		expect(result.ok).toBe(false);
		expect(result.errors.alt).toBeTruthy();
	});

	test("schemas exist for figure, callout, activity and aside", () => {
		expect(BLOCK_CONFIG_SCHEMAS.figure.nodeType).toBe("figure");
		expect(BLOCK_CONFIG_SCHEMAS.callout.nodeType).toBe("callout");
		expect(BLOCK_CONFIG_SCHEMAS.activityBlock.nodeType).toBe("activityBlock");
		expect(BLOCK_CONFIG_SCHEMAS.asideLayout.nodeType).toBe("asideLayout");
	});

	test("mvp pedagogical schemas declare className style field", () => {
		for (const key of ["figure", "callout", "activityBlock"] as const) {
			const field = BLOCK_CONFIG_SCHEMAS[key].fields.find((f) => f.key === "className");
			expect(field?.group).toBe("style");
			expect(field?.attr).toBe("className");
			expect(field?.default).toBe("");
		}
		expect(
			BLOCK_CONFIG_SCHEMAS.asideLayout.fields.some((f) => f.key === "className"),
		).toBe(false);
	});

	test("activity title round-trip and defaults", () => {
		const values = readBlockConfig("activityBlock", { title: "Exercício 1" });
		expect(values).toEqual({ title: "Exercício 1", className: "" });
		expect(writeBlockConfig("activityBlock", values)).toEqual({
			title: "Exercício 1",
			className: "",
		});

		const defaults = readBlockConfig("activityBlock", {});
		expect(defaults.title).toBe("Agora é com você");
		expect(defaults.className).toBe("");
	});

	test("aside side/ratio round-trip and invalid enum fallback", () => {
		const values = readBlockConfig("asideLayout", {
			side: "right",
			ratio: "1-2",
		});
		expect(values).toEqual({ side: "right", ratio: "1-2" });
		expect(writeBlockConfig("asideLayout", values)).toEqual({
			side: "right",
			ratio: "1-2",
		});

		const fallback = readBlockConfig("asideLayout", {
			side: "middle",
			ratio: "2-2",
		});
		expect(fallback).toEqual({ side: "left", ratio: "1-3" });
	});
});
