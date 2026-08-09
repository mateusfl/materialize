import { DIAGRAMADOR_FONT_FAMILY } from "$lib/export/constants";
import type {
	DiagramadorBlock,
	DiagramadorDocument,
	DiagramadorFrame,
	DiagramadorInline,
	DiagramadorPage,
	DiagramadorStyle,
	DiagramadorTextFrame,
	Len,
} from "$lib/export/diagramadorTypes";
import { mmToPt } from "$lib/export/units";
import { borderSides } from "./blockChrome";
import type {
	IrBlock,
	IrBox,
	IrBoxChrome,
	IrChromeZone,
	IrDocument,
	IrInline,
	IrPage,
	IrTextStyle,
} from "./types";

const HEADER_BAND_MM = 10;
const FOOTER_BAND_MM = 10;

function mm(n: number): string {
	return `${n}mm`;
}

function rectTuple(rect: { x: number; y: number; w: number; h: number }): [
	Len,
	Len,
	Len,
	Len,
] {
	return [mm(rect.x), mm(rect.y), mm(rect.w), mm(rect.h)];
}

function styleFromPartial(
	style: Partial<IrTextStyle> | undefined,
): DiagramadorStyle | undefined {
	if (!style) return undefined;
	const out: DiagramadorStyle = {};
	if (style.fontFamily) out.fontFamily = style.fontFamily;
	if (style.fontSizePt != null) out.fontSize = style.fontSizePt;
	if (style.fontWeight != null) out.fontWeight = style.fontWeight;
	if (style.fontStyle) out.fontStyle = style.fontStyle;
	if (style.lineHeight != null) out.lineHeight = style.lineHeight;
	if (style.color) out.color = style.color;
	if (style.underline) out.underline = true;
	if (style.strikethrough) out.strikethrough = true;
	return Object.keys(out).length ? out : undefined;
}

function mapInlines(content: IrInline[]): DiagramadorInline[] {
	const out: DiagramadorInline[] = [];
	for (const inline of content) {
		if (inline.type === "break") {
			out.push({ type: "text", text: "\n" });
			continue;
		}
		out.push({
			type: "text",
			text: inline.text,
			...(inline.style ? { style: styleFromPartial(inline.style) } : {}),
		});
	}
	return out.length ? out : [{ type: "text", text: "" }];
}

function mapBlock(block: IrBlock): DiagramadorBlock {
	const style: DiagramadorStyle = {
		...styleFromPartial(block.style),
		...(block.style?.align ? { textAlign: block.style.align } : {}),
		...(block.style?.spaceAfterPt != null
			? { spaceAfter: block.style.spaceAfterPt }
			: {}),
		...(block.style?.indentLeftPt != null
			? { indentLeft: block.style.indentLeftPt }
			: {}),
	};
	return {
		type: "paragraph",
		content: mapInlines(block.content),
		...(Object.keys(style).length ? { style } : {}),
		...(block.marker ? { marker: block.marker } : {}),
	};
}

function mapChrome(
	chrome: IrBoxChrome,
	opts?: { omitBorder?: boolean },
): Pick<DiagramadorTextFrame, "fill" | "radius" | "padding" | "border"> {
	const out: Pick<
		DiagramadorTextFrame,
		"fill" | "radius" | "padding" | "border"
	> = {};
	if (chrome.fill) out.fill = chrome.fill;
	if (chrome.radiusMm != null) out.radius = mmToPt(chrome.radiusMm);
	if (chrome.paddingMm) {
		const p = chrome.paddingMm;
		out.padding = {
			top: mm(p.top),
			right: mm(p.right),
			bottom: mm(p.bottom),
			left: mm(p.left),
		};
	}
	if (chrome.border && !opts?.omitBorder) {
		out.border = {
			width: mm(chrome.border.widthMm),
			color: chrome.border.color,
			...(chrome.border.style ? { style: chrome.border.style } : {}),
			// Always emit all four — diagramador defaults omitted sides to true.
			sides: borderSides(chrome.border.sides ?? {}),
		};
	}
	return out;
}

function isUniformSides(sides: {
	top: boolean;
	right: boolean;
	bottom: boolean;
	left: boolean;
}): boolean {
	return sides.top && sides.right && sides.bottom && sides.left;
}

/**
 * Partial borders are straight Line items in diagramador — they ignore radius and
 * square off rounded fills. When radius > 0, paint inset accent bars instead.
 */
function partialBorderAccentFrames(
	id: string,
	rect: { x: number; y: number; w: number; h: number },
	border: NonNullable<IrBoxChrome["border"]>,
	radiusMm: number,
): DiagramadorFrame[] {
	const sides = borderSides(border.sides ?? {});
	const r = Math.max(0, Math.min(radiusMm, rect.w / 2, rect.h / 2));
	const bw = Math.max(border.widthMm, 0.1);
	const frames: DiagramadorFrame[] = [];

	if (sides.top) {
		frames.push({
			id: `${id}-edge-t`,
			type: "shape",
			shape: "rect",
			rect: rectTuple({
				x: rect.x + r,
				y: rect.y,
				w: Math.max(0.1, rect.w - 2 * r),
				h: bw,
			}),
			fill: border.color,
		});
	}
	if (sides.bottom) {
		frames.push({
			id: `${id}-edge-b`,
			type: "shape",
			shape: "rect",
			rect: rectTuple({
				x: rect.x + r,
				y: rect.y + rect.h - bw,
				w: Math.max(0.1, rect.w - 2 * r),
				h: bw,
			}),
			fill: border.color,
		});
	}
	if (sides.left) {
		frames.push({
			id: `${id}-edge-l`,
			type: "shape",
			shape: "rect",
			rect: rectTuple({
				x: rect.x,
				y: rect.y + r,
				w: bw,
				h: Math.max(0.1, rect.h - 2 * r),
			}),
			fill: border.color,
		});
	}
	if (sides.right) {
		frames.push({
			id: `${id}-edge-r`,
			type: "shape",
			shape: "rect",
			rect: rectTuple({
				x: rect.x + rect.w - bw,
				y: rect.y + r,
				w: bw,
				h: Math.max(0.1, rect.h - 2 * r),
			}),
			fill: border.color,
		});
	}
	return frames;
}

function usesAccentBars(chrome: IrBoxChrome | undefined): boolean {
	if (!chrome?.border?.sides) return false;
	if (chrome.radiusMm == null || chrome.radiusMm <= 0) return false;
	const sides = borderSides(chrome.border.sides);
	if (isUniformSides(sides)) return false;
	return sides.top || sides.right || sides.bottom || sides.left;
}

function mapBoxToFrames(box: IrBox): DiagramadorFrame[] {
	if (box.kind === "shape") {
		const chrome = box.chrome;
		if (usesAccentBars(chrome)) {
			return [
				{
					id: box.id,
					type: "shape",
					shape: "rect",
					rect: rectTuple(box.rect),
					...mapChrome(chrome, { omitBorder: true }),
				},
				...partialBorderAccentFrames(
					box.id,
					box.rect,
					chrome.border!,
					chrome.radiusMm!,
				),
			];
		}
		return [
			{
				id: box.id,
				type: "shape",
				shape: "rect",
				rect: rectTuple(box.rect),
				...mapChrome(chrome),
			},
		];
	}
	if (box.kind === "image") {
		return [
			{
				id: box.id,
				type: "image",
				src: box.src,
				rect: rectTuple(box.rect),
				fit: "contain",
			},
		];
	}

	const chrome = box.chrome;
	if (chrome && usesAccentBars(chrome)) {
		return [
			{
				id: box.id,
				type: "text",
				rect: rectTuple(box.rect),
				overflow: box.overflow ?? "clip",
				blocks: box.blocks.map(mapBlock),
				...mapChrome(chrome, { omitBorder: true }),
			},
			...partialBorderAccentFrames(
				box.id,
				box.rect,
				chrome.border!,
				chrome.radiusMm!,
			),
		];
	}

	return [
		{
			id: box.id,
			type: "text",
			rect: rectTuple(box.rect),
			overflow: box.overflow ?? "clip",
			blocks: box.blocks.map(mapBlock),
			...(chrome ? mapChrome(chrome) : {}),
		},
	];
}

function chromeFrames(
	zone: IrChromeZone | undefined,
	idPrefix: string,
	y: number,
	x: number,
	width: number,
	bandH: number,
	fontSizePt: number,
): DiagramadorFrame[] {
	if (!zone) return [];
	const third = width / 3;
	const slots: {
		key: "left" | "center" | "right";
		text?: string;
		align: DiagramadorStyle["textAlign"];
	}[] = [
		{ key: "left", text: zone.left, align: "left" },
		{ key: "center", text: zone.center, align: "center" },
		{ key: "right", text: zone.right, align: "right" },
	];
	const frames: DiagramadorFrame[] = [];
	slots.forEach((slot, i) => {
		const text = slot.text?.trim();
		if (!text) return;
		frames.push({
			id: `${idPrefix}-${slot.key}`,
			type: "text",
			rect: [mm(x + i * third), mm(y), mm(third), mm(bandH)],
			overflow: "clip",
			blocks: [
				{
					type: "paragraph",
					content: [{ type: "text", text }],
					style: {
						fontFamily: DIAGRAMADOR_FONT_FAMILY,
						fontSize: fontSizePt,
						textAlign: slot.align,
					},
				},
			],
		});
	});
	return frames;
}

function lowerPage(page: IrPage, index: number): DiagramadorPage {
	const pageNum = index + 1;
	const { left, right, top, bottom } = page.marginMm;
	const chromeX = left;
	const chromeW = Math.max(20, page.widthMm - left - right);

	const frames: DiagramadorFrame[] = [
		...chromeFrames(
			page.header,
			`header-${pageNum}`,
			top,
			chromeX,
			chromeW,
			HEADER_BAND_MM,
			10,
		),
		...page.boxes.flatMap(mapBoxToFrames),
		...chromeFrames(
			page.footer,
			`footer-${pageNum}`,
			page.heightMm - bottom - FOOTER_BAND_MM,
			chromeX,
			chromeW,
			FOOTER_BAND_MM,
			9,
		),
	];

	return { frames };
}

/**
 * Intermediate representation → diagramador Document JSON shape.
 * Chrome zones become up to three text frames (L/C/R).
 */
export function lowerIrToDiagramador(ir: IrDocument): DiagramadorDocument {
	return {
		meta: { title: "Materialize export", language: "pt-BR" },
		page: { size: "A4", margins: 0 },
		style: {
			fontFamily: DIAGRAMADOR_FONT_FAMILY,
			fontSize: 10.5,
			lineHeight: 1.45,
		},
		pages: ir.pages.map((page, index) => lowerPage(page, index)),
	};
}
