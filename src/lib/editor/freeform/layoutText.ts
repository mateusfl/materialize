/**
 * Layout one freeform text block around image obstacles (page coords).
 */
import {
	layoutNextLine as pretextLayoutNextLine,
	type LayoutCursor,
	type PreparedTextWithSegments,
} from "@chenglou/pretext";
import {
	carveTextLineSlots,
	getRectIntervalsForBand,
	pickWidestSlot,
	type Interval,
	type Rect,
} from "./bandCarve";
import type { TextAlign } from "./geometry";
import type { ImageObstacle } from "./pageObstacles";
import {
	FREEFORM_TEXT_FONT,
	FREEFORM_TEXT_LINE_HEIGHT,
	FREEFORM_TEXT_PAD_X,
	FREEFORM_TEXT_PAD_Y,
	WRAP_IMAGE_PADDING_X,
	WRAP_IMAGE_PADDING_Y,
	getPrepared,
} from "./pretext";
import {
	getPolygonIntervalForBand,
	transformWrapPoints,
} from "./wrapHull";

export type PositionedLine = {
	/** Page-absolute x of the line start. */
	x: number;
	/** Page-absolute y of the line top. */
	y: number;
	/** Measured glyph width. */
	width: number;
	/** Slot width used for alignment. */
	slotWidth: number;
	/** Slot left (page-absolute) for alignment. */
	slotLeft: number;
	text: string;
};

export type TextBlockRegion = {
	x: number;
	y: number;
	w: number;
	h: number;
};

export type LayoutLineResult = {
	text: string;
	width: number;
	end: LayoutCursor;
};

/** Injectable line engine (defaults to Pretext; tests can stub without canvas). */
export type LayoutEngine = {
	prepare: (text: string, font: string) => PreparedTextWithSegments | unknown;
	layoutNextLine: (
		prepared: PreparedTextWithSegments | unknown,
		cursor: LayoutCursor,
		maxWidth: number,
	) => LayoutLineResult | null;
};

export type LayoutTextOptions = {
	font?: string;
	lineHeight?: number;
	padX?: number;
	padY?: number;
	imagePaddingX?: number;
	imagePaddingY?: number;
	textAlign?: TextAlign;
	/** Max bands to scan when skipping fully blocked rows (safety). */
	maxBands?: number;
	/** Minimum block height after auto-height. */
	minHeight?: number;
	engine?: LayoutEngine;
};

export type LayoutTextResult = {
	lines: PositionedLine[];
	/** Suggested outer block height (includes padding). */
	suggestedH: number;
	lineHeight: number;
	font: string;
};

const DEFAULT_MIN_HEIGHT = 32;
const DEFAULT_MAX_BANDS = 400;

const defaultEngine: LayoutEngine = {
	prepare: getPrepared,
	layoutNextLine: (prepared, cursor, maxWidth) =>
		pretextLayoutNextLine(
			prepared as PreparedTextWithSegments,
			cursor,
			maxWidth,
		),
};

function blockedIntervalsForBand(
	obstacles: ImageObstacle[] | Rect[],
	bandTop: number,
	bandBottom: number,
	imagePaddingX: number,
	imagePaddingY: number,
): Interval[] {
	// Legacy: plain rects
	if (obstacles.length === 0) return [];
	const first = obstacles[0]!;
	if (!("rect" in first)) {
		return getRectIntervalsForBand(
			obstacles as Rect[],
			bandTop,
			bandBottom,
			imagePaddingX,
			imagePaddingY,
		);
	}

	const blocked: Interval[] = [];
	for (const obs of obstacles as ImageObstacle[]) {
		if (obs.hullNorm && obs.hullNorm.length >= 3) {
			const points = transformWrapPoints(
				obs.hullNorm,
				obs.rect,
				obs.rotation,
			);
			const interval = getPolygonIntervalForBand(
				points,
				bandTop,
				bandBottom,
				imagePaddingX,
				imagePaddingY,
			);
			if (interval) blocked.push(interval);
			continue;
		}
		// Rotated rect without hull: use AABB of rotated box as a single rect obstacle
		if (Math.abs(obs.rotation) > 0.01) {
			const pts = transformWrapPoints(
				[
					{ x: 0, y: 0 },
					{ x: 1, y: 0 },
					{ x: 1, y: 1 },
					{ x: 0, y: 1 },
				],
				obs.rect,
				obs.rotation,
			);
			const interval = getPolygonIntervalForBand(
				pts,
				bandTop,
				bandBottom,
				imagePaddingX,
				imagePaddingY,
			);
			if (interval) blocked.push(interval);
			continue;
		}
		blocked.push(
			...getRectIntervalsForBand(
				[obs.rect],
				bandTop,
				bandBottom,
				imagePaddingX,
				imagePaddingY,
			),
		);
	}
	return blocked;
}

function alignLineX(
	slotLeft: number,
	slotWidth: number,
	lineWidth: number,
	align: TextAlign,
): number {
	if (align === "center") return slotLeft + (slotWidth - lineWidth) / 2;
	if (align === "right") return slotLeft + slotWidth - lineWidth;
	return slotLeft;
}

/**
 * Lay out `text` inside the text block bbox, carving around obstacles (page space).
 * Accepts `ImageObstacle[]` or legacy `Rect[]`.
 */
export function layoutFreeformText(
	text: string,
	block: TextBlockRegion,
	obstacles: ImageObstacle[] | Rect[],
	options: LayoutTextOptions = {},
): LayoutTextResult {
	const font = options.font ?? FREEFORM_TEXT_FONT;
	const lineHeight = options.lineHeight ?? FREEFORM_TEXT_LINE_HEIGHT;
	const padX = options.padX ?? FREEFORM_TEXT_PAD_X;
	const padY = options.padY ?? FREEFORM_TEXT_PAD_Y;
	const imagePaddingX = options.imagePaddingX ?? WRAP_IMAGE_PADDING_X;
	const imagePaddingY = options.imagePaddingY ?? WRAP_IMAGE_PADDING_Y;
	const textAlign = options.textAlign ?? "left";
	const maxBands = options.maxBands ?? DEFAULT_MAX_BANDS;
	const minHeight = options.minHeight ?? DEFAULT_MIN_HEIGHT;
	const engine = options.engine ?? defaultEngine;

	const regionLeft = block.x + padX;
	const regionRight = block.x + block.w - padX;
	const regionWidth = Math.max(0, regionRight - regionLeft);
	const regionTop = block.y + padY;

	const normalized = text.replace(/\u00a0/g, " ");
	if (!normalized.trim() || regionWidth < 1) {
		return {
			lines: [],
			suggestedH: minHeight,
			lineHeight,
			font,
		};
	}

	const prepared = engine.prepare(normalized, font);
	let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };
	let lineTop = regionTop;
	const lines: PositionedLine[] = [];
	let bands = 0;

	while (bands < maxBands) {
		bands += 1;
		const bandTop = lineTop;
		const bandBottom = lineTop + lineHeight;
		const blocked = blockedIntervalsForBand(
			obstacles,
			bandTop,
			bandBottom,
			imagePaddingX,
			imagePaddingY,
		);
		const slots = carveTextLineSlots(
			{ left: regionLeft, right: regionRight },
			blocked,
		);
		const slot = pickWidestSlot(slots);
		if (slot === null) {
			lineTop += lineHeight;
			continue;
		}

		const width = slot.right - slot.left;
		const line = engine.layoutNextLine(prepared, cursor, width);
		if (line === null) break;

		const slotWidth = width;
		lines.push({
			x: Math.round(
				alignLineX(slot.left, slotWidth, line.width, textAlign),
			),
			y: Math.round(lineTop),
			width: line.width,
			slotWidth,
			slotLeft: slot.left,
			text: line.text,
		});
		cursor = line.end;
		lineTop += lineHeight;
	}

	const contentBottom =
		lines.length === 0
			? regionTop
			: lines[lines.length - 1]!.y + lineHeight;
	const suggestedH = Math.max(
		minHeight,
		Math.ceil(contentBottom - block.y + padY),
	);

	return { lines, suggestedH, lineHeight, font };
}

/** Convert page-absolute lines to coordinates relative to the text block origin. */
export function toLocalLines(
	lines: PositionedLine[],
	blockX: number,
	blockY: number,
): PositionedLine[] {
	return lines.map((line) => ({
		...line,
		x: line.x - blockX,
		y: line.y - blockY,
		slotLeft: line.slotLeft - blockX,
	}));
}
