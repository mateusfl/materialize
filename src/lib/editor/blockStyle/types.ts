/** Border application mode — unified vs per-side Tailwind utilities. */
export type BorderMode = "all" | "sides";

export type BorderSide = "t" | "r" | "b" | "l";

export type BgToken =
	| "none"
	| "stone-50"
	| "indigo-50"
	| "green-50"
	| "amber-50"
	| "rose-50";

export type BorderWidthToken = "0" | "1" | "2" | "4";

export type BorderColorToken =
	| "stone-200"
	| "stone-400"
	| "indigo-500"
	| "green-600"
	| "orange-500"
	| "cyan-600";

export type RoundedToken = "none" | "md" | "lg" | "full";

export type PaddingToken = "0" | "1" | "2" | "3" | "4" | "6" | "8";

/**
 * Typed style state edited by BlockStyleSection.
 * Wire format is a space-separated `attrs.className` of catalog utilities.
 */
export type BlockStyleState = {
	bg: BgToken;
	borderMode: BorderMode;
	borderWidth: BorderWidthToken;
	borderColor: BorderColorToken;
	borderWidths: Record<BorderSide, BorderWidthToken>;
	borderColors: Record<BorderSide, BorderColorToken>;
	rounded: RoundedToken;
	paddingTop: PaddingToken;
	paddingRight: PaddingToken;
	paddingBottom: PaddingToken;
	paddingLeft: PaddingToken;
};

/**
 * Fallback when `attrs.className` is empty — gray chrome, no radius.
 * Must stay in sync with `FALLBACK_BLOCK_CLASS_NAME` (serialize).
 */
export const DEFAULT_BLOCK_STYLE_STATE: BlockStyleState = {
	bg: "stone-50",
	borderMode: "all",
	borderWidth: "1",
	borderColor: "stone-200",
	borderWidths: { t: "0", r: "0", b: "0", l: "0" },
	borderColors: {
		t: "stone-200",
		r: "stone-200",
		b: "stone-200",
		l: "stone-200",
	},
	rounded: "none",
	paddingTop: "3",
	paddingRight: "3",
	paddingBottom: "3",
	paddingLeft: "3",
};

/** Deep-enough clone for draft state (nested border side maps). */
export function cloneBlockStyleState(
	source: BlockStyleState = DEFAULT_BLOCK_STYLE_STATE,
): BlockStyleState {
	return {
		...source,
		borderWidths: { ...source.borderWidths },
		borderColors: { ...source.borderColors },
	};
}

/** Node types that expose the Estilo section in BlockConfigChrome. */
export const STYLE_SUPPORTED_NODE_TYPES = [
	"figure",
	"callout",
	"activityBlock",
] as const;

export type StyleSupportedNodeType = (typeof STYLE_SUPPORTED_NODE_TYPES)[number];

export function supportsBlockStyle(nodeType: string): boolean {
	return (STYLE_SUPPORTED_NODE_TYPES as readonly string[]).includes(nodeType);
}
