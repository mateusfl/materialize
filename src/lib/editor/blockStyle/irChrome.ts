import { A4_WIDTH_MM, A4_WIDTH_PX, type CalloutVariant } from "$lib/editor/types";
import type { IrBoxChrome } from "$lib/ir/types";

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

const CALLOUT_FILLS: Record<CalloutVariant, string> = {
	objetivo: "#eef2ff",
	conceituacao: "#f0fdf4",
	glossario: "#fff1f2",
	atencao: "#fffbeb",
	dica: "#fafaf9",
};

const CALLOUT_BORDER_LEFT: Record<CalloutVariant, string> = {
	objetivo: "#6366f1",
	conceituacao: "#16a34a",
	glossario: "#a8a29e",
	atencao: "#f97316",
	dica: "#0891b2",
};

export function calloutChrome(variant: CalloutVariant): IrBoxChrome {
	return {
		fill: CALLOUT_FILLS[variant],
		radiusMm: RADIUS_MM,
		paddingMm: { ...CALLOUT_PADDING_MM },
		border: {
			widthMm: BORDER_LEFT_WIDTH_MM,
			color: CALLOUT_BORDER_LEFT[variant],
			style: "solid",
			sides: { left: true },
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
			sides: { top: true, right: true, bottom: true, left: true },
		},
	};
}
