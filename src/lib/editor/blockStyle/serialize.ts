import { cn } from "../../utils";
import {
	BG_CLASS,
	BORDER_COLOR_ALL_CLASS,
	BORDER_WIDTH_ALL_CLASS,
	ROUNDED_CLASS,
	paddingClass,
	sideBorderColorClass,
	sideBorderWidthClass,
} from "./catalog";
import {
	DEFAULT_BLOCK_STYLE_STATE,
	cloneBlockStyleState,
	type BgToken,
	type BlockStyleState,
	type BorderColorToken,
	type BorderSide,
	type BorderWidthToken,
	type PaddingToken,
	type RoundedToken,
} from "./types";

const SIDES: BorderSide[] = ["t", "r", "b", "l"];

const BG_BY_CLASS = invert(BG_CLASS) as Record<string, Exclude<BgToken, "none">>;
const BORDER_WIDTH_ALL_BY_CLASS = invert(BORDER_WIDTH_ALL_CLASS) as Record<
	string,
	Exclude<BorderWidthToken, "0">
>;
const BORDER_COLOR_ALL_BY_CLASS = invert(BORDER_COLOR_ALL_CLASS) as Record<
	string,
	BorderColorToken
>;
const ROUNDED_BY_CLASS = invert(ROUNDED_CLASS) as Record<string, RoundedToken>;

const SIDE_WIDTH_BY_CLASS: Record<string, { side: BorderSide; width: BorderWidthToken }> =
	{};
const SIDE_COLOR_BY_CLASS: Record<string, { side: BorderSide; color: BorderColorToken }> =
	{};

for (const side of SIDES) {
	for (const width of ["1", "2", "4"] as const) {
		const cls = sideBorderWidthClass(side, width);
		if (cls) SIDE_WIDTH_BY_CLASS[cls] = { side, width };
	}
	for (const color of Object.keys(BORDER_COLOR_ALL_CLASS) as BorderColorToken[]) {
		const cls = sideBorderColorClass(side, color);
		SIDE_COLOR_BY_CLASS[cls] = { side, color };
	}
}

const PADDING_BY_CLASS: Record<string, { side: BorderSide; value: PaddingToken }> =
	{};
for (const side of SIDES) {
	for (const value of ["1", "2", "3", "4", "6", "8"] as const) {
		const cls = paddingClass(side, value);
		if (cls) PADDING_BY_CLASS[cls] = { side, value };
	}
}

function invert<K extends string>(map: Record<K, string>): Record<string, K> {
	const out: Record<string, K> = {};
	for (const [key, value] of Object.entries(map) as [K, string][]) {
		out[value] = key;
	}
	return out;
}

function hasRoundedUtility(className: string): boolean {
	return /\brounded(?:-\S+)?(?:\s|$)/.test(className);
}

/** Serialize typed style state to a space-separated className string. */
export function styleStateToClassName(state: BlockStyleState): string {
	const parts: string[] = [];

	if (state.bg !== "none") {
		const cls = BG_CLASS[state.bg];
		if (cls) parts.push(cls);
	}

	if (state.borderMode === "all") {
		if (state.borderWidth !== "0") {
			const widthCls = BORDER_WIDTH_ALL_CLASS[state.borderWidth];
			if (widthCls) {
				parts.push(widthCls);
				parts.push(BORDER_COLOR_ALL_CLASS[state.borderColor]);
			}
		}
	} else {
		for (const side of SIDES) {
			const widthCls = sideBorderWidthClass(side, state.borderWidths[side]);
			if (widthCls) {
				parts.push(widthCls);
				parts.push(sideBorderColorClass(side, state.borderColors[side]));
			}
		}
	}

	parts.push(ROUNDED_CLASS[state.rounded]);

	const pads: [BorderSide, PaddingToken][] = [
		["t", state.paddingTop],
		["r", state.paddingRight],
		["b", state.paddingBottom],
		["l", state.paddingLeft],
	];
	for (const [side, value] of pads) {
		const cls = paddingClass(side, value);
		if (cls) parts.push(cls);
	}

	return parts.join(" ");
}

/** Gray chrome + `rounded-none` when JSON omits `className`. */
export const FALLBACK_BLOCK_CLASS_NAME = styleStateToClassName(
	DEFAULT_BLOCK_STYLE_STATE,
);

/**
 * Hydrate controls from a className string.
 * Empty / missing → DEFAULT (fallback). Unknown tokens ignored.
 * Per-side border utilities ⇒ `sides`; unified ⇒ `all`.
 */
export function classNameToStyleState(className: string | null | undefined): BlockStyleState {
	const state = cloneBlockStyleState();
	if (!className || !className.trim()) return state;

	const tokens = className.trim().split(/\s+/);
	let sawSideBorder = false;
	let sawAllBorder = false;
	let sawRounded = false;

	// Start from a blank slate so partial classNames don't keep gray padding/bg.
	state.bg = "none";
	state.borderWidth = "0";
	state.borderMode = "all";
	state.rounded = "none";
	state.paddingTop = "0";
	state.paddingRight = "0";
	state.paddingBottom = "0";
	state.paddingLeft = "0";
	state.borderWidths = { t: "0", r: "0", b: "0", l: "0" };
	state.borderColors = {
		t: "stone-200",
		r: "stone-200",
		b: "stone-200",
		l: "stone-200",
	};

	for (const token of tokens) {
		if (BG_BY_CLASS[token]) {
			state.bg = BG_BY_CLASS[token];
			continue;
		}

		if (ROUNDED_BY_CLASS[token]) {
			sawRounded = true;
			state.rounded = ROUNDED_BY_CLASS[token];
			continue;
		}

		const pad = PADDING_BY_CLASS[token];
		if (pad) {
			if (pad.side === "t") state.paddingTop = pad.value;
			else if (pad.side === "r") state.paddingRight = pad.value;
			else if (pad.side === "b") state.paddingBottom = pad.value;
			else state.paddingLeft = pad.value;
			continue;
		}

		const sideWidth = SIDE_WIDTH_BY_CLASS[token];
		if (sideWidth) {
			sawSideBorder = true;
			state.borderWidths[sideWidth.side] = sideWidth.width;
			continue;
		}

		const sideColor = SIDE_COLOR_BY_CLASS[token];
		if (sideColor) {
			sawSideBorder = true;
			state.borderColors[sideColor.side] = sideColor.color;
			continue;
		}

		if (BORDER_WIDTH_ALL_BY_CLASS[token]) {
			sawAllBorder = true;
			state.borderWidth = BORDER_WIDTH_ALL_BY_CLASS[token];
			continue;
		}

		if (BORDER_COLOR_ALL_BY_CLASS[token]) {
			sawAllBorder = true;
			state.borderColor = BORDER_COLOR_ALL_BY_CLASS[token];
			continue;
		}
	}

	if (sawSideBorder) {
		state.borderMode = "sides";
	} else if (sawAllBorder) {
		state.borderMode = "all";
	}

	if (!sawRounded) {
		state.rounded = "none";
	}

	return state;
}

/**
 * Merge structural layout classes with author `className`.
 * Empty className → full gray fallback. Missing radius → inject `rounded-none`.
 */
export function mergeBlockClassName(
	base: string,
	className?: string | null,
): string {
	const extra = (className ?? "").trim();
	if (!extra) return cn(base, FALLBACK_BLOCK_CLASS_NAME);
	if (hasRoundedUtility(extra)) return cn(base, extra);
	return cn(base, "rounded-none", extra);
}
