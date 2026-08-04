/**
 * Facade over @chenglou/pretext for freeform text measurement/layout.
 * Keep the canvas `font` string aligned with FreeformBlockView CSS (named fonts only).
 */
import {
	prepareWithSegments,
	type LayoutCursor,
	type PreparedTextWithSegments,
} from "@chenglou/pretext";
import {
	DEFAULT_FREEFORM_TYPOGRAPHY,
	type FreeformTypography,
} from "./geometry";

export function lineHeightFromFontSize(fontSizePx: number): number {
	return Math.round(fontSizePx * 1.375);
}

export function fontFromTypography(typo: FreeformTypography): string {
	let family = typo.fontFamily
		.split(",")
		.map((part) => part.trim())
		.filter(
			(part) =>
				part.length > 0 &&
				part !== "system-ui" &&
				part !== "-apple-system" &&
				part !== "BlinkMacSystemFont",
		)
		.join(", ");
	if (!family) family = '"Roboto Variable", Roboto, Arial, sans-serif';
	const stylePrefix = typo.fontStyle === "normal" ? "" : `${typo.fontStyle} `;
	return `${stylePrefix}${typo.fontWeight} ${typo.fontSize}px ${family}`;
}

/** Matches default freeform typography. */
export const FREEFORM_TEXT_FONT = fontFromTypography(DEFAULT_FREEFORM_TYPOGRAPHY);

/** Tailwind `leading-snug` ≈ 1.375 × fontSize. */
export const FREEFORM_TEXT_LINE_HEIGHT = lineHeightFromFontSize(
	DEFAULT_FREEFORM_TYPOGRAPHY.fontSize,
);

/** Horizontal padding inside the text block (`px-1`). */
export const FREEFORM_TEXT_PAD_X = 4;

/** Vertical padding inside the text block (`py-0.5`). */
export const FREEFORM_TEXT_PAD_Y = 2;

/** Gap between glyphs and image obstacle edges when carving. */
export const WRAP_IMAGE_PADDING_X = 8;
export const WRAP_IMAGE_PADDING_Y = 4;

const preparedByKey = new Map<string, PreparedTextWithSegments>();

/**
 * Build a canvas font shorthand from CSS computed style, avoiding bare `system-ui`
 * (canvas/DOM mismatch on macOS). Falls back to FREEFORM_TEXT_FONT.
 */
export function resolveCanvasFontFromCss(
	style: Pick<
		CSSStyleDeclaration,
		"fontStyle" | "fontWeight" | "fontSize" | "fontFamily"
	> | null | undefined,
): string {
	if (!style) return FREEFORM_TEXT_FONT;
	const fontStyle = style.fontStyle?.trim() || "normal";
	const fontWeight = style.fontWeight?.trim() || "400";
	const fontSize = style.fontSize?.trim() || "15px";
	let family = style.fontFamily?.trim() || '"Roboto Variable", Roboto, sans-serif';
	family = family
		.split(",")
		.map((part) => part.trim())
		.filter(
			(part) =>
				part.length > 0 &&
				part !== "system-ui" &&
				part !== "-apple-system" &&
				part !== "BlinkMacSystemFont",
		)
		.join(", ");
	if (!family) family = '"Roboto Variable", Roboto, Arial, sans-serif';
	const stylePrefix = fontStyle === "normal" ? "" : `${fontStyle} `;
	return `${stylePrefix}${fontWeight} ${fontSize} ${family}`;
}

export function getPrepared(
	text: string,
	font: string = FREEFORM_TEXT_FONT,
): PreparedTextWithSegments {
	const key = `${font}::${text}`;
	const cached = preparedByKey.get(key);
	if (cached !== undefined) return cached;
	const prepared = prepareWithSegments(text, font);
	preparedByKey.set(key, prepared);
	return prepared;
}

export function clearPreparedCache(): void {
	preparedByKey.clear();
}

export type { LayoutCursor, PreparedTextWithSegments };
