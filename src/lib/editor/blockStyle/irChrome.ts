import { A4_WIDTH_MM, A4_WIDTH_PX, type CalloutVariant } from "$lib/editor/types";
import type { IrBoxChrome } from "$lib/ir/types";
import { classNameToStyleState } from "./serialize";
import type {
	BgToken,
	BlockStyleState,
	BorderColorToken,
	BorderSide,
	BorderWidthToken,
	PaddingToken,
	RoundedToken,
} from "./types";

function pxToMm(px: number): number {
	return (px / A4_WIDTH_PX) * A4_WIDTH_MM;
}

const RADIUS_MM = pxToMm(8);
const CALLOUT_PADDING_MM = {
	top: pxToMm(12),
	right: pxToMm(16),
	bottom: pxToMm(12),
	left: pxToMm(16),
};
const ACTIVITY_PADDING_MM = {
	top: pxToMm(16),
	right: pxToMm(16),
	bottom: pxToMm(16),
	left: pxToMm(16),
};
const BORDER_LEFT_WIDTH_MM = pxToMm(4);
const ACTIVITY_BORDER_WIDTH_MM = pxToMm(2);

/** Matches `.editor-aside-cell` in layout.css (lavender wash + purple top bar). */
const ASIDE_FILL = "#faf5ff";
const ASIDE_BORDER = "#9333ea";

const BG_HEX: Record<Exclude<BgToken, "none">, string> = {
	"stone-50": "#fafaf9",
	"indigo-50": "#eef2ff",
	"green-50": "#f0fdf4",
	"amber-50": "#fffbeb",
	"rose-50": "#fff1f2",
};

const BORDER_HEX: Record<BorderColorToken, string> = {
	"stone-200": "#e7e5e4",
	"stone-400": "#a8a29e",
	"indigo-500": "#6366f1",
	"green-600": "#16a34a",
	"orange-500": "#f97316",
	"cyan-600": "#0891b2",
};

const CALLOUT_FILLS: Record<CalloutVariant, string> = {
	objetivo: BG_HEX["indigo-50"],
	conceituacao: BG_HEX["green-50"],
	glossario: BG_HEX["rose-50"],
	atencao: BG_HEX["amber-50"],
	dica: BG_HEX["stone-50"],
};

const CALLOUT_BORDER_LEFT: Record<CalloutVariant, string> = {
	objetivo: BORDER_HEX["indigo-500"],
	conceituacao: BORDER_HEX["green-600"],
	glossario: BORDER_HEX["stone-400"],
	atencao: BORDER_HEX["orange-500"],
	dica: BORDER_HEX["cyan-600"],
};

const SIDES: BorderSide[] = ["t", "r", "b", "l"];

/** Diagramador Sides defaults missing keys to true — always emit all four. */
export type IrBorderSides = {
	top: boolean;
	right: boolean;
	bottom: boolean;
	left: boolean;
};

export function borderSides(partial: {
	top?: boolean;
	right?: boolean;
	bottom?: boolean;
	left?: boolean;
}): IrBorderSides {
	return {
		top: partial.top === true,
		right: partial.right === true,
		bottom: partial.bottom === true,
		left: partial.left === true,
	};
}

function paddingTokenToMm(token: PaddingToken): number {
	const rem = Number(token) * 0.25;
	return pxToMm(rem * 16);
}

function borderWidthTokenToMm(token: BorderWidthToken): number {
	if (token === "0") return 0;
	return pxToMm(Number(token));
}

function roundedTokenToMm(token: RoundedToken): number {
	switch (token) {
		case "none":
			return 0;
		case "md":
			return pxToMm(6);
		case "lg":
			return pxToMm(8);
		case "full":
			return pxToMm(9999);
	}
}

/** Convert BlockStyleState (from attrs.className) into IR chrome. */
export function styleStateToChrome(state: BlockStyleState): IrBoxChrome {
	const chrome: IrBoxChrome = {
		radiusMm: roundedTokenToMm(state.rounded),
		paddingMm: {
			top: paddingTokenToMm(state.paddingTop),
			right: paddingTokenToMm(state.paddingRight),
			bottom: paddingTokenToMm(state.paddingBottom),
			left: paddingTokenToMm(state.paddingLeft),
		},
	};

	if (state.bg !== "none") {
		chrome.fill = BG_HEX[state.bg];
	}

	if (state.borderMode === "all") {
		const widthMm = borderWidthTokenToMm(state.borderWidth);
		if (widthMm > 0) {
			chrome.border = {
				widthMm,
				color: BORDER_HEX[state.borderColor],
				style: "solid",
				sides: borderSides({
					top: true,
					right: true,
					bottom: true,
					left: true,
				}),
			};
		}
	} else {
		const active = SIDES.filter((s) => state.borderWidths[s] !== "0");
		if (active.length > 0) {
			let widthMm = 0;
			let colorToken: BorderColorToken = state.borderColors[active[0]!];
			for (const side of active) {
				const w = borderWidthTokenToMm(state.borderWidths[side]);
				if (w >= widthMm) {
					widthMm = w;
					colorToken = state.borderColors[side];
				}
			}
			chrome.border = {
				widthMm,
				color: BORDER_HEX[colorToken],
				style: "solid",
				sides: borderSides({
					top: active.includes("t"),
					right: active.includes("r"),
					bottom: active.includes("b"),
					left: active.includes("l"),
				}),
			};
		}
	}

	return chrome;
}

/**
 * Prefer author className; fall back to variant/activity defaults when empty.
 */
export function chromeFromClassName(
	className: string | null | undefined,
	fallback: IrBoxChrome,
): IrBoxChrome {
	if (!className || !className.trim()) return fallback;
	return styleStateToChrome(classNameToStyleState(className));
}

export function calloutChrome(variant: CalloutVariant): IrBoxChrome {
	return {
		fill: CALLOUT_FILLS[variant],
		radiusMm: RADIUS_MM,
		paddingMm: { ...CALLOUT_PADDING_MM },
		border: {
			widthMm: BORDER_LEFT_WIDTH_MM,
			color: CALLOUT_BORDER_LEFT[variant],
			style: "solid",
			sides: borderSides({ left: true }),
		},
	};
}

export function activityChrome(): IrBoxChrome {
	return {
		fill: CALLOUT_FILLS.objetivo,
		radiusMm: RADIUS_MM,
		paddingMm: { ...ACTIVITY_PADDING_MM },
		border: {
			widthMm: ACTIVITY_BORDER_WIDTH_MM,
			color: CALLOUT_BORDER_LEFT.objetivo,
			style: "solid",
			sides: borderSides({
				top: true,
				right: true,
				bottom: true,
				left: true,
			}),
		},
	};
}

/** Default lateral cell chrome — mirrors `.editor-aside-cell`. */
export function asideChrome(): IrBoxChrome {
	return {
		fill: ASIDE_FILL,
		radiusMm: pxToMm(4),
		paddingMm: {
			top: pxToMm(10.4),
			right: pxToMm(12),
			bottom: pxToMm(10.4),
			left: pxToMm(12),
		},
		border: {
			widthMm: pxToMm(3),
			color: ASIDE_BORDER,
			style: "solid",
			sides: borderSides({ top: true }),
		},
	};
}
