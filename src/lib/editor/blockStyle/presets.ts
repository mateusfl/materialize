import type { CalloutVariant } from "../types";

/**
 * Insert/demo presets — whitelist utilities only (see blockStyle catalog).
 * Replaces the old hardcoded CALLOUT_VARIANT_CLASSES on the NodeView.
 */
export const CALLOUT_VARIANT_CLASS_NAME: Record<CalloutVariant, string> = {
	objetivo:
		"bg-indigo-50 border-l-4 border-l-indigo-500 rounded-lg pt-3 pr-4 pb-3 pl-4",
	conceituacao:
		"bg-green-50 border-l-4 border-l-green-600 rounded-lg pt-3 pr-4 pb-3 pl-4",
	glossario:
		"bg-rose-50 border-l-4 border-l-stone-400 rounded-lg pt-3 pr-4 pb-3 pl-4",
	atencao:
		"bg-amber-50 border-l-4 border-l-orange-500 rounded-lg pt-3 pr-4 pb-3 pl-4",
	dica: "bg-stone-50 border-l-4 border-l-cyan-600 rounded-lg pt-3 pr-4 pb-3 pl-4",
};

/** Default shell for new activity blocks (catalog insert). */
export const ACTIVITY_DEFAULT_CLASS_NAME =
	"bg-indigo-50 border-2 border-indigo-500 rounded-lg pt-4 pr-4 pb-4 pl-4";

/** Default shell for new figures (catalog insert). */
export const FIGURE_DEFAULT_CLASS_NAME = "border border-stone-200 rounded-lg";
