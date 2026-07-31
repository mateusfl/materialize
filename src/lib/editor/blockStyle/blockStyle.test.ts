import { describe, expect, test } from "bun:test";
import {
	BLOCK_STYLE_SAFELIST,
	FALLBACK_BLOCK_CLASS_NAME,
	ROUNDED_OPTIONS,
	classNameToStyleState,
	cloneBlockStyleState,
	mergeBlockClassName,
	styleStateToClassName,
	type BlockStyleState,
} from "./index";

function baseState(overrides: Partial<BlockStyleState> = {}): BlockStyleState {
	const base = cloneBlockStyleState();
	return {
		...base,
		...overrides,
		borderWidths: {
			...base.borderWidths,
			...(overrides.borderWidths ?? {}),
		},
		borderColors: {
			...base.borderColors,
			...(overrides.borderColors ?? {}),
		},
	};
}

/** Minimal state: no chrome except explicit overrides (+ rounded-none always). */
function bareState(overrides: Partial<BlockStyleState> = {}): BlockStyleState {
	return baseState({
		bg: "none",
		borderMode: "all",
		borderWidth: "0",
		paddingTop: "0",
		paddingRight: "0",
		paddingBottom: "0",
		paddingLeft: "0",
		rounded: "none",
		...overrides,
	});
}

describe("blockStyle serialize", () => {
	test("default state serializes to gray fallback with rounded-none", () => {
		expect(FALLBACK_BLOCK_CLASS_NAME).toBe(
			"bg-stone-50 border border-stone-200 rounded-none pt-3 pr-3 pb-3 pl-3",
		);
		expect(styleStateToClassName(baseState())).toBe(FALLBACK_BLOCK_CLASS_NAME);
		expect(classNameToStyleState("")).toEqual(baseState());
		expect(classNameToStyleState(null)).toEqual(baseState());
		expect(classNameToStyleState(FALLBACK_BLOCK_CLASS_NAME)).toEqual(baseState());
	});

	test("round-trip all mode with bg, border, rounded, padding", () => {
		const state = bareState({
			bg: "indigo-50",
			borderMode: "all",
			borderWidth: "2",
			borderColor: "indigo-500",
			rounded: "md",
			paddingTop: "3",
			paddingRight: "4",
			paddingBottom: "3",
			paddingLeft: "4",
		});
		const className = styleStateToClassName(state);
		expect(className).toBe(
			"bg-indigo-50 border-2 border-indigo-500 rounded-md pt-3 pr-4 pb-3 pl-4",
		);
		expect(classNameToStyleState(className)).toEqual(state);
	});

	test("always emits rounded utility including rounded-none", () => {
		expect(styleStateToClassName(bareState({ rounded: "none" }))).toBe(
			"rounded-none",
		);
		expect(styleStateToClassName(bareState({ rounded: "lg" }))).toBe(
			"rounded-lg",
		);
		expect(styleStateToClassName(bareState({ rounded: "full" }))).toBe(
			"rounded-full",
		);
		expect(classNameToStyleState("rounded-none").rounded).toBe("none");
		expect(classNameToStyleState("").rounded).toBe("none");
	});

	test("mergeBlockClassName uses fallback or injects rounded-none", () => {
		expect(mergeBlockClassName("my-4", "")).toBe(
			`my-4 ${FALLBACK_BLOCK_CLASS_NAME}`,
		);
		expect(mergeBlockClassName("my-4", "pt-3")).toBe("my-4 rounded-none pt-3");
		expect(mergeBlockClassName("my-4", "rounded-md pt-3")).toBe(
			"my-4 rounded-md pt-3",
		);
		expect(mergeBlockClassName("my-4", "rounded-none")).toBe(
			"my-4 rounded-none",
		);
	});

	test("round-trip sides mode with per-side width and color", () => {
		const state = bareState({
			borderMode: "sides",
			borderWidths: { t: "2", r: "0", b: "4", l: "1" },
			borderColors: {
				t: "indigo-500",
				r: "stone-200",
				b: "orange-500",
				l: "green-600",
			},
		});
		const className = styleStateToClassName(state);
		expect(className).toBe(
			"border-t-2 border-t-indigo-500 border-b-4 border-b-orange-500 border-l border-l-green-600 rounded-none",
		);
		const hydrated = classNameToStyleState(className);
		expect(hydrated.borderMode).toBe("sides");
		expect(hydrated.borderWidths).toEqual(state.borderWidths);
		expect(hydrated.borderColors.t).toBe("indigo-500");
		expect(hydrated.borderColors.b).toBe("orange-500");
		expect(hydrated.borderColors.l).toBe("green-600");
		expect(hydrated.rounded).toBe("none");
	});

	test("hydration detects all vs sides", () => {
		expect(classNameToStyleState("border-2 border-stone-400").borderMode).toBe(
			"all",
		);
		expect(
			classNameToStyleState("border-t border-t-cyan-600").borderMode,
		).toBe("sides");
	});

	test("unknown tokens are ignored", () => {
		const hydrated = classNameToStyleState(
			"bg-indigo-50 flex mystery-class rounded-lg hover:bg-red-500 pt-2",
		);
		expect(hydrated.bg).toBe("indigo-50");
		expect(hydrated.rounded).toBe("lg");
		expect(hydrated.paddingTop).toBe("2");
		expect(styleStateToClassName(hydrated)).toBe("bg-indigo-50 rounded-lg pt-2");
	});

	test("width 0 omits border utilities", () => {
		expect(styleStateToClassName(bareState({ borderColor: "indigo-500" }))).toBe(
			"rounded-none",
		);
		expect(
			styleStateToClassName(
				bareState({
					borderMode: "sides",
					borderWidths: { t: "0", r: "0", b: "0", l: "0" },
				}),
			),
		).toBe("rounded-none");
	});

	test("UI copy Médio maps to md → rounded-md", () => {
		const medio = ROUNDED_OPTIONS.find((o) => o.label === "Médio");
		expect(medio?.token).toBe("md");
		expect(styleStateToClassName(bareState({ rounded: "md" }))).toBe(
			"rounded-md",
		);
	});

	test("safelist includes side border color utilities", () => {
		expect(BLOCK_STYLE_SAFELIST).toContain("border-t-indigo-500");
		expect(BLOCK_STYLE_SAFELIST).toContain("border-l-2");
		expect(BLOCK_STYLE_SAFELIST).toContain("bg-amber-50");
		expect(BLOCK_STYLE_SAFELIST).toContain("rounded-none");
		expect(BLOCK_STYLE_SAFELIST).toContain("rounded-full");
		expect(BLOCK_STYLE_SAFELIST).toContain("pl-8");
	});
});
