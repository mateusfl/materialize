import type { JSONContent } from "@tiptap/core";
import { isFreeformMode } from "$lib/editor/freeform/geometry";
import {
	A4_WIDTH_MM,
	A4_WIDTH_PX,
	DEFAULT_PAGE_DEFAULTS,
	type PageAttrs,
	type TypographyScale,
	resolveChromeParts,
} from "$lib/editor/types";
import { resolvePageSettings } from "$lib/editor/utils/pageLayout";
import { DIAGRAMADOR_FONT_FAMILY } from "$lib/export/constants";
import { pxToPt } from "$lib/export/units";
import { CompileIrError } from "./errors";
import {
	createDiagnostic,
	createImageBox,
	createIrDocument,
	createIrPage,
	createTextBox,
	nextIrBoxId,
	resetIrIdSequence,
} from "./factories";
import {
	IR_A4_HEIGHT_MM,
	IR_A4_WIDTH_MM,
	type IrBlock,
	type IrBox,
	type IrChromeZone,
	type IrDiagnostic,
	type IrDocument,
	type IrInline,
	type IrPage,
	type IrTextStyle,
} from "./types";

const UNWRAP_TYPES = new Set([
	"columnLayout",
	"column",
	"asideLayout",
	"aside",
	"main",
]);

const HEADER_BAND_MM = 10;
const FOOTER_BAND_MM = 10;
const CHROME_GAP_MM = 2;
const BOX_GAP_MM = 2;

type TipTapNode = JSONContent & {
	type?: string;
	attrs?: Record<string, unknown>;
	content?: TipTapNode[];
	marks?: { type: string; attrs?: Record<string, unknown> }[];
	text?: string;
};

function weightToNumber(weight: string): number {
	switch (weight) {
		case "bold":
		case "semibold":
			return 700;
		case "medium":
			return 500;
		default:
			return 400;
	}
}

function pxToMm(px: number): number {
	return (px / A4_WIDTH_PX) * A4_WIDTH_MM;
}

function chromeZoneOrUndefined(
	parts: { left: string; center: string; right: string },
): IrChromeZone | undefined {
	const left = parts.left.trim();
	const center = parts.center.trim();
	const right = parts.right.trim();
	if (!left && !center && !right) return undefined;
	return {
		...(left ? { left } : {}),
		...(center ? { center } : {}),
		...(right ? { right } : {}),
	};
}

function markStyle(
	marks: TipTapNode["marks"] | undefined,
): Partial<IrTextStyle> | undefined {
	if (!marks?.length) return undefined;
	const style: Partial<IrTextStyle> = {};
	for (const mark of marks) {
		switch (mark.type) {
			case "bold":
				style.fontWeight = 700;
				break;
			case "italic":
				style.fontStyle = "italic";
				break;
			case "underline":
				style.underline = true;
				break;
			case "strike":
				style.strikethrough = true;
				break;
			default:
				throw new CompileIrError(
					mark.type,
					`Unsupported TipTap mark for IR compile: ${mark.type}`,
				);
		}
	}
	return style;
}

function inlinesFromContent(content: TipTapNode[] | undefined): IrInline[] {
	const out: IrInline[] = [];
	for (const child of content ?? []) {
		if (child.type === "hardBreak") {
			out.push({ type: "break" });
			continue;
		}
		if (child.type === "text" || child.text != null) {
			const style = markStyle(child.marks);
			out.push({
				type: "text",
				text: child.text ?? "",
				...(style ? { style } : {}),
			});
			continue;
		}
		throw new CompileIrError(
			child.type ?? "unknown",
			`Unsupported TipTap inline for IR compile: ${child.type ?? "unknown"}`,
		);
	}
	return out.length > 0 ? out : [{ type: "text", text: "" }];
}

function headingLevel(attrs: Record<string, unknown> | undefined): 1 | 2 | 3 | 4 {
	const level = Number(attrs?.level ?? 1);
	if (level === 2 || level === 3 || level === 4) return level;
	return 1;
}

function blockFromHeading(
	node: TipTapNode,
	typography: TypographyScale,
): IrBlock {
	const level = headingLevel(node.attrs);
	const key = `h${level}` as const;
	const entry = typography[key];
	return {
		type: "paragraph",
		content: inlinesFromContent(node.content),
		style: {
			fontFamily: DIAGRAMADOR_FONT_FAMILY,
			fontSizePt: pxToPt(entry.sizePx),
			fontWeight: weightToNumber(String(entry.weight)),
			spaceAfterPt: 6,
		},
	};
}

function blockFromParagraph(
	node: TipTapNode,
	typography: TypographyScale,
): IrBlock {
	return {
		type: "paragraph",
		content: inlinesFromContent(node.content),
		style: {
			fontFamily: DIAGRAMADOR_FONT_FAMILY,
			fontSizePt: pxToPt(typography.body.sizePx),
			fontWeight: weightToNumber(String(typography.body.weight)),
			lineHeight: 1.45,
			spaceAfterPt: 4,
		},
	};
}

function estimateBlocksMm(blocks: IrBlock[], widthMm: number): number {
	const widthPt = widthMm * 2.83465;
	let totalPt = 0;
	for (const block of blocks) {
		const fontPt = block.style?.fontSizePt ?? 11;
		const lineHeight =
			typeof block.style?.lineHeight === "number" ? block.style.lineHeight : 1.45;
		const text = block.content
			.map((inline) => (inline.type === "text" ? inline.text : "\n"))
			.join("");
		const charsPerLine = Math.max(8, Math.floor(widthPt / (fontPt * 0.5)));
		let lines = 0;
		for (const segment of text.split("\n")) {
			lines += Math.max(1, Math.ceil(segment.length / charsPerLine));
		}
		totalPt +=
			lines * fontPt * lineHeight + (block.style?.spaceAfterPt ?? 0);
	}
	return (totalPt / 2.83465) * 1.15;
}

function collectFlowBlocks(
	nodes: TipTapNode[] | undefined,
	typography: TypographyScale,
	out: IrBlock[],
): void {
	for (const node of nodes ?? []) {
		const type = node.type ?? "unknown";
		if (UNWRAP_TYPES.has(type)) {
			collectFlowBlocks(node.content, typography, out);
			continue;
		}
		if (type === "heading") {
			out.push(blockFromHeading(node, typography));
			continue;
		}
		if (type === "paragraph") {
			out.push(blockFromParagraph(node, typography));
			continue;
		}
		throw new CompileIrError(type);
	}
}

function stackFlowBoxes(
	blocks: IrBlock[],
	band: { x: number; y: number; w: number; h: number },
): { boxes: IrBox[]; diagnostics: IrDiagnostic[] } {
	const boxes: IrBox[] = [];
	const diagnostics: IrDiagnostic[] = [];
	if (blocks.length === 0) return { boxes, diagnostics };

	let y = band.y;
	const bottom = band.y + band.h;
	let i = 0;
	while (i < blocks.length) {
		const remaining = bottom - y;
		if (remaining <= 0.5) {
			diagnostics.push(
				createDiagnostic(
					"warning",
					"overflow",
					"Conteúdo ultrapassa a mancha da página",
				),
			);
			break;
		}

		const chunk: IrBlock[] = [];
		let chunkH = 0;
		while (i < blocks.length) {
			const next = blocks[i]!;
			const nextH = estimateBlocksMm([next], band.w);
			if (chunk.length > 0 && chunkH + BOX_GAP_MM + nextH > remaining) break;
			chunk.push(next);
			chunkH += (chunk.length > 1 ? BOX_GAP_MM : 0) + nextH;
			i += 1;
			if (chunkH >= remaining) break;
		}

		if (chunk.length === 0) {
			chunk.push(blocks[i]!);
			i += 1;
			chunkH = estimateBlocksMm(chunk, band.w);
		}

		const clipped = chunkH > remaining;
		const height = Math.min(chunkH, remaining);
		const id = nextIrBoxId("flow");
		boxes.push(
			createTextBox({
				id,
				rect: { x: band.x, y, w: band.w, h: height },
				blocks: chunk,
				overflow: "clip",
			}),
		);
		y += height + BOX_GAP_MM;
		if (clipped || (i < blocks.length && bottom - y <= 0.5)) {
			diagnostics.push(
				createDiagnostic(
					"warning",
					"overflow",
					"Conteúdo ultrapassa a mancha da página",
					id,
				),
			);
			break;
		}
	}

	if (i < blocks.length && diagnostics.length === 0) {
		diagnostics.push(
			createDiagnostic(
				"warning",
				"overflow",
				"Conteúdo ultrapassa a mancha da página",
			),
		);
	}

	return { boxes, diagnostics };
}

function compileFreeformBoxes(page: TipTapNode): IrBox[] {
	const boxes: IrBox[] = [];
	for (const child of page.content ?? []) {
		const type = child.type ?? "unknown";
		if (type !== "freeformBlock") {
			throw new CompileIrError(type);
		}
		const attrs = child.attrs ?? {};
		const kind = attrs.kind === "image" ? "image" : "text";
		const x = Number(attrs.x);
		const y = Number(attrs.y);
		const w = Number(attrs.w);
		const h = Number(attrs.h);
		if (![x, y, w, h].every((n) => Number.isFinite(n))) {
			throw new CompileIrError(
				"freeformBlock",
				"freeformBlock incompleto: rect tipTap (x,y,w,h) inválido",
			);
		}
		const rect = {
			x: pxToMm(x),
			y: pxToMm(y),
			w: pxToMm(w),
			h: pxToMm(h),
		};
		const id = nextIrBoxId("ff");
		if (kind === "image") {
			const src = typeof attrs.src === "string" ? attrs.src.trim() : "";
			if (!src) {
				throw new CompileIrError(
					"freeformBlock",
					"freeformBlock image sem src",
				);
			}
			boxes.push(
				createImageBox({
					id,
					rect,
					src,
					...(typeof attrs.alt === "string" ? { alt: attrs.alt } : {}),
				}),
			);
			continue;
		}
		const text =
			typeof attrs.text === "string" ? attrs.text : "";
		const fontSize =
			typeof attrs.fontSize === "number" && Number.isFinite(attrs.fontSize)
				? attrs.fontSize
				: 15;
		const fontWeight =
			typeof attrs.fontWeight === "string"
				? Number.parseInt(attrs.fontWeight, 10) || 400
				: 400;
		const fontStyle =
			attrs.fontStyle === "italic" ? ("italic" as const) : ("normal" as const);
		const align =
			attrs.textAlign === "center" || attrs.textAlign === "right"
				? attrs.textAlign
				: "left";
		boxes.push(
			createTextBox({
				id,
				rect,
				overflow: "clip",
				blocks: [
					{
						type: "paragraph",
						content: [{ type: "text", text }],
						style: {
							fontFamily: DIAGRAMADOR_FONT_FAMILY,
							fontSizePt: pxToPt(fontSize),
							fontWeight,
							fontStyle,
							align,
							lineHeight: 1.35,
						},
					},
				],
			}),
		);
	}
	return boxes;
}

function compilePage(
	page: TipTapNode,
	pageNumber: number,
	pageDefaults: unknown,
): IrPage {
	if (page.type !== "page") {
		throw new CompileIrError(page.type ?? "unknown");
	}

	const settings = resolvePageSettings(
		page.attrs as PageAttrs,
		pageDefaults ?? DEFAULT_PAGE_DEFAULTS,
	);
	const { marginMm, typography, header, footer } = settings;
	const { top, right, bottom, left } = marginMm;

	const headerZone = chromeZoneOrUndefined(
		resolveChromeParts(header, pageNumber, {
			showPageNumber: header.showPageNumber ?? true,
		}),
	);
	const footerZone = chromeZoneOrUndefined(
		resolveChromeParts(footer, pageNumber),
	);

	const contentTop = top + HEADER_BAND_MM + CHROME_GAP_MM;
	const contentBottomPad = bottom + FOOTER_BAND_MM + CHROME_GAP_MM;
	const contentH = Math.max(
		20,
		IR_A4_HEIGHT_MM - contentTop - contentBottomPad,
	);
	const contentW = Math.max(20, IR_A4_WIDTH_MM - left - right);
	const band = { x: left, y: contentTop, w: contentW, h: contentH };

	const margin = {
		top,
		right,
		bottom,
		left,
	};

	if (isFreeformMode(page.attrs?.mode)) {
		return createIrPage({
			id: `page-${pageNumber}`,
			widthMm: IR_A4_WIDTH_MM,
			heightMm: IR_A4_HEIGHT_MM,
			marginMm: margin,
			...(headerZone ? { header: headerZone } : {}),
			...(footerZone ? { footer: footerZone } : {}),
			boxes: compileFreeformBoxes(page),
		});
	}

	const blocks: IrBlock[] = [];
	collectFlowBlocks(page.content, typography, blocks);
	const { boxes, diagnostics } = stackFlowBoxes(blocks, band);

	return createIrPage({
		id: `page-${pageNumber}`,
		widthMm: IR_A4_WIDTH_MM,
		heightMm: IR_A4_HEIGHT_MM,
		marginMm: margin,
		...(headerZone ? { header: headerZone } : {}),
		...(footerZone ? { footer: footerZone } : {}),
		boxes,
		...(diagnostics.length ? { diagnostics } : {}),
	});
}

/**
 * TipTap JSON → intermediate representation (visual authority).
 * Fail-closed on unsupported node/mark types.
 */
export function compileToIr(doc: JSONContent): IrDocument {
	resetIrIdSequence();
	const root = doc as TipTapNode;
	if (root.type !== "doc") {
		throw new CompileIrError(root.type ?? "unknown", 'raiz deve ser type "doc"');
	}

	const pages = (root.content ?? []).filter((n) => n.type === "page");
	if (pages.length === 0) {
		throw new CompileIrError("doc", "documento não tem páginas");
	}

	const pageDefaults = root.attrs?.pageDefaults ?? DEFAULT_PAGE_DEFAULTS;
	const irPages = pages.map((page, index) =>
		compilePage(page, index + 1, pageDefaults),
	);

	return createIrDocument({ pages: irPages });
}
