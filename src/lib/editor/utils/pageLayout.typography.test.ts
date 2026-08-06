import { describe, expect, test } from "bun:test";
import { normalizeHeadingWeight, normalizeTypography } from "./pageLayout";

describe("normalizeHeadingWeight", () => {
	test("keeps regular and bold", () => {
		expect(normalizeHeadingWeight("regular", "bold")).toBe("regular");
		expect(normalizeHeadingWeight("bold", "regular")).toBe("bold");
	});

	test("maps legacy semibold to bold", () => {
		expect(normalizeHeadingWeight("semibold", "regular")).toBe("bold");
	});

	test("falls back on unknown values", () => {
		expect(normalizeHeadingWeight("heavy", "regular")).toBe("regular");
		expect(normalizeHeadingWeight(undefined, "bold")).toBe("bold");
	});
});

describe("normalizeTypography legacy weights", () => {
	test("coerces stored semibold headings into bold", () => {
		const scale = normalizeTypography({
			h2: { sizePx: 22, weight: "semibold" },
			h3: { sizePx: 17, weight: "semibold" },
		});
		expect(scale.h2.weight).toBe("bold");
		expect(scale.h3.weight).toBe("bold");
		expect(scale.h1.weight).toBe("bold");
	});
});
