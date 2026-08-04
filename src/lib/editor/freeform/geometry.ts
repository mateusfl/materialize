export type PageMode = "flow" | "freeform";

export type FreeformKind = "text" | "image";

export type TextAlign = "left" | "center" | "right";

export function normalizePageMode(value: unknown): PageMode {
	return value === "freeform" ? "freeform" : "flow";
}

export function isFreeformMode(value: unknown): boolean {
	return normalizePageMode(value) === "freeform";
}

export function normalizeFreeformKind(value: unknown): FreeformKind {
	return value === "image" ? "image" : "text";
}

export function normalizeTextAlign(value: unknown): TextAlign {
	if (value === "center" || value === "right") return value;
	return "left";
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

export const DEFAULT_FREEFORM_TEXT = "Duplo clique para editar o texto";

export const DEFAULT_ROTATION = 0;

export type FreeformTypography = {
	fontFamily: string;
	fontSize: number;
	color: string;
	textAlign: TextAlign;
	fontWeight: string;
	fontStyle: string;
};

export const DEFAULT_FREEFORM_TYPOGRAPHY: FreeformTypography = {
	fontFamily: '"Roboto Variable", Roboto, "Helvetica Neue", Arial, sans-serif',
	fontSize: 15,
	color: "#1c1917",
	textAlign: "left",
	fontWeight: "400",
	fontStyle: "normal",
};

export function normalizeRotation(value: unknown): number {
	const n = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
	if (!Number.isFinite(n)) return DEFAULT_ROTATION;
	// Normalize to (-180, 180]
	let deg = ((n % 360) + 360) % 360;
	if (deg > 180) deg -= 360;
	return deg;
}

export function snapRotation(degrees: number, step = 15): number {
	const snapped = Math.round(degrees / step) * step;
	return Object.is(snapped, -0) ? 0 : snapped;
}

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

export function normalizeFreeformTypography(
	partial: Partial<FreeformTypography> | null | undefined,
): FreeformTypography {
	const base = DEFAULT_FREEFORM_TYPOGRAPHY;
	const fontSize =
		typeof partial?.fontSize === "number" && Number.isFinite(partial.fontSize)
			? Math.min(96, Math.max(8, partial.fontSize))
			: base.fontSize;
	return {
		fontFamily:
			typeof partial?.fontFamily === "string" && partial.fontFamily.trim()
				? partial.fontFamily.trim()
				: base.fontFamily,
		fontSize,
		color:
			typeof partial?.color === "string" && partial.color.trim()
				? partial.color.trim()
				: base.color,
		textAlign: normalizeTextAlign(partial?.textAlign),
		fontWeight:
			typeof partial?.fontWeight === "string" && partial.fontWeight.trim()
				? partial.fontWeight.trim()
				: base.fontWeight,
		fontStyle:
			typeof partial?.fontStyle === "string" && partial.fontStyle.trim()
				? partial.fontStyle.trim()
				: base.fontStyle,
	};
}

export type Point = { x: number; y: number };

/** Corners of the local box, then rotated around center → axis-aligned bounds. */
export function rotatedAabb(
	x: number,
	y: number,
	w: number,
	h: number,
	rotationDeg: number,
): { x: number; y: number; w: number; h: number } {
	const rad = (normalizeRotation(rotationDeg) * Math.PI) / 180;
	if (Math.abs(rad) < 1e-9) return { x, y, w, h };
	const cx = x + w / 2;
	const cy = y + h / 2;
	const cos = Math.cos(rad);
	const sin = Math.sin(rad);
	const corners: Point[] = [
		{ x, y },
		{ x: x + w, y },
		{ x: x + w, y: y + h },
		{ x, y: y + h },
	];
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const c of corners) {
		const dx = c.x - cx;
		const dy = c.y - cy;
		const rx = cx + dx * cos - dy * sin;
		const ry = cy + dx * sin + dy * cos;
		if (rx < minX) minX = rx;
		if (ry < minY) minY = ry;
		if (rx > maxX) maxX = rx;
		if (ry > maxY) maxY = ry;
	}
	return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

export function isRotatedFullyOutsidePage(
	x: number,
	y: number,
	w: number,
	h: number,
	rotationDeg: number,
	pageW: number,
	pageH: number,
): boolean {
	const box = rotatedAabb(x, y, w, h, rotationDeg);
	return isFullyOutsidePage(box.x, box.y, box.w, box.h, pageW, pageH);
}

/** Map screen-space pointer delta into the object's local axes (given CSS rotate). */
export function screenDeltaToLocal(
	dx: number,
	dy: number,
	rotationDeg: number,
): { dx: number; dy: number } {
	const rad = (normalizeRotation(rotationDeg) * Math.PI) / 180;
	const cos = Math.cos(rad);
	const sin = Math.sin(rad);
	return {
		dx: dx * cos + dy * sin,
		dy: -dx * sin + dy * cos,
	};
}
