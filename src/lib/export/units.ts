/** Shared unit conversion for the diagramador render path. */

/** CSS px → PDF pt (96 CSS px ≈ 72 pt). */
export function pxToPt(px: number): number {
	return px * 0.75;
}

/** PDF pt → mm. */
export function ptToMm(pt: number): number {
	return pt / 2.83465;
}
