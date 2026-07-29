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

	test("schemas exist for figure, callout, activity and aside", () => {
		expect(BLOCK_CONFIG_SCHEMAS.figure.nodeType).toBe("figure");
		expect(BLOCK_CONFIG_SCHEMAS.callout.nodeType).toBe("callout");
		expect(BLOCK_CONFIG_SCHEMAS.activityBlock.nodeType).toBe("activityBlock");
		expect(BLOCK_CONFIG_SCHEMAS.asideLayout.nodeType).toBe("asideLayout");
	});

	test("activity title round-trip and defaults", () => {
		const values = readBlockConfig("activityBlock", { title: "Exercício 1" });
		expect(values).toEqual({ title: "Exercício 1" });
		expect(writeBlockConfig("activityBlock", values)).toEqual({
			title: "Exercício 1",
		});

		const defaults = readBlockConfig("activityBlock", {});
		expect(defaults.title).toBe("Agora é com você");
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
