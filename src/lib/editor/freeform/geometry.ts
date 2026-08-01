export type PageMode = "flow" | "freeform";

export type FreeformKind = "text" | "image";

export function normalizePageMode(value: unknown): PageMode {
	return value === "freeform" ? "freeform" : "flow";
}

export function isFreeformMode(value: unknown): boolean {
	return normalizePageMode(value) === "freeform";
}

export function normalizeFreeformKind(value: unknown): FreeformKind {
	return value === "image" ? "image" : "text";
}

/** True when the block rect has no intersection with the page rect [0, pageW) × [0, pageH). */
export function isFullyOutsidePage(
	x: number,
	y: number,
	w: number,
	h: number,
	pageW: number,
	pageH: number,
): boolean {
	return x + w <= 0 || y + h <= 0 || x >= pageW || y >= pageH;
}

export type FreeformGeom = {
	x: number;
	y: number;
	w: number;
	h: number;
	zIndex: number;
};

export const DEFAULT_FREEFORM_GEOM: FreeformGeom = {
	x: 48,
	y: 64,
	w: 280,
	h: 80,
	zIndex: 1,
};

export const DEFAULT_FREEFORM_TEXT =
	"Duplo clique para editar o texto";

export function normalizeFreeformGeom(
	partial: Partial<FreeformGeom> | null | undefined,
	fallback: FreeformGeom = DEFAULT_FREEFORM_GEOM,
): FreeformGeom {
	const num = (v: unknown, d: number) =>
		typeof v === "number" && Number.isFinite(v) ? v : d;
	return {
		x: num(partial?.x, fallback.x),
		y: num(partial?.y, fallback.y),
		w: Math.max(40, num(partial?.w, fallback.w)),
		h: Math.max(32, num(partial?.h, fallback.h)),
		zIndex: Math.round(num(partial?.zIndex, fallback.zIndex)),
	};
}
