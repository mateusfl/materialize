import type { JSONContent } from "@tiptap/core";
import { isFreeformMode } from "$lib/editor/freeform/geometry";
import {
	A4_WIDTH_MM,
	A4_WIDTH_PX,
	CALLOUT_LABELS,
	DEFAULT_COLUMN_GAP_MM,
	DEFAULT_PAGE_DEFAULTS,
	type PageAttrs,
	type TypographyScale,
	isAsideRatio,
	isAsideSide,
	isCalloutVariant,
	resolveChromeParts,
} from "$lib/editor/types";
import { normalizeWidths } from "$lib/editor/utils/columnWidths";
import { columnGapMm, resolvePageSettings } from "$lib/editor/utils/pageLayout";
import { DIAGRAMADOR_FONT_FAMILY } from "$lib/export/constants";
import { pxToPt } from "$lib/export/units";
import { CompileIrError } from "./errors";
import { activityChrome, asideChrome, calloutChrome, chromeFromClassName } from "./blockChrome";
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
	type IrBoxChrome,
	type IrChromeZone,
	type IrDiagnostic,
	type IrDocument,
	type IrInline,
	type IrPage,
	type IrTextStyle,
} from "./types";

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

type FlowAtom =
	| { kind: "block"; block: IrBlock }
	| { kind: "image"; src: string; alt?: string; caption?: IrBlock }
	| {
			kind: "panel";
			chrome: IrBoxChrome;
			children: Array<Extract<FlowAtom, { kind: "block" }>>;
	  };

type FlowSegment =
	| { kind: "flow"; atoms: FlowAtom[] }
	| {
			kind: "columns";
			widths: number[];
			gapMm: number;
			columns: FlowAtom[][];
			/** Shell chrome per column (aside cell wash); undefined = plain. */
			columnChrome?: Array<IrBoxChrome | undefined>;
		};

type ActivityItem = {
	id?: string;
	type?: string;
	label?: string;
	lines?: number;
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

function estimateImageHeightMm(bandW: number, remaining: number): number {
	return Math.min(bandW * 0.64, remaining, 60);
}

function calloutLabelBlock(
	label: string,
	typography: TypographyScale,
): IrBlock {
	const entry = typography.h4;
	return {
		type: "paragraph",
		content: [
			{
				type: "text",
				text: label.toLocaleUpperCase("pt-BR"),
				style: { fontWeight: 700 },
			},
		],
		style: {
			fontFamily: DIAGRAMADOR_FONT_FAMILY,
			fontSizePt: pxToPt(entry.sizePx),
			fontWeight: 700,
			spaceAfterPt: 2,
		},
	};
}

function figureCaptionBlock(
	caption: string,
	typography: TypographyScale,
): IrBlock {
	const entry = typography.footer;
	return {
		type: "paragraph",
		content: [
			{ type: "text", text: caption, style: { fontStyle: "italic" } },
		],
		style: {
			fontFamily: DIAGRAMADOR_FONT_FAMILY,
			fontSizePt: pxToPt(entry.sizePx),
			fontStyle: "italic",
			lineHeight: 1.35,
			spaceAfterPt: 4,
		},
	};
}

function activityTitleBlock(
	title: string,
	typography: TypographyScale,
): IrBlock {
	const entry = typography.h3;
	return {
		type: "paragraph",
		content: [{ type: "text", text: title }],
		style: {
			fontFamily: DIAGRAMADOR_FONT_FAMILY,
			fontSizePt: pxToPt(entry.sizePx),
			fontWeight: weightToNumber(String(entry.weight)),
			spaceAfterPt: 4,
		},
	};
}

function activityItemBlock(
	label: string,
	marker: string,
	typography: TypographyScale,
): IrBlock {
	return {
		type: "paragraph",
		content: [{ type: "text", text: label }],
		marker: { text: marker, hanging: true },
		style: {
			fontFamily: DIAGRAMADOR_FONT_FAMILY,
			fontSizePt: pxToPt(typography.body.sizePx),
			fontWeight: weightToNumber(String(typography.body.weight)),
			lineHeight: 1.45,
			spaceAfterPt: 2,
		},
	};
}

function blankLineBlock(typography: TypographyScale): IrBlock {
	return {
		type: "paragraph",
		content: [{ type: "text", text: "" }],
		style: {
			fontFamily: DIAGRAMADOR_FONT_FAMILY,
			fontSizePt: pxToPt(typography.body.sizePx),
			lineHeight: 1.45,
			spaceAfterPt: 4,
		},
	};
}

function collectListItemAtoms(
	item: TipTapNode,
	typography: TypographyScale,
	marker: string,
	indentLeftPt: number,
	out: FlowAtom[],
	diagnostics: IrDiagnostic[],
): void {
	const inner: FlowAtom[] = [];
	collectFlowAtoms(item.content, typography, inner, diagnostics);
	let first = true;
	for (const atom of inner) {
		if (atom.kind !== "block") {
			out.push(atom);
			continue;
		}
		if (first) {
			out.push({
				kind: "block",
				block: {
					...atom.block,
					marker: { text: marker, hanging: true },
					style: { ...atom.block.style, indentLeftPt },
				},
			});
			first = false;
		} else {
			out.push(atom);
		}
	}
}

function panelChildrenFromAtoms(
	atoms: FlowAtom[],
	context: string,
): Array<Extract<FlowAtom, { kind: "block" }>> {
	const children: Array<Extract<FlowAtom, { kind: "block" }>> = [];
	for (const atom of atoms) {
		if (atom.kind !== "block") {
			throw new CompileIrError(
				context,
				`Painel pedagógico não suporta ${atom.kind} no v1`,
			);
		}
		children.push(atom);
	}
	return children;
}

function collectFlowAtoms(
	nodes: TipTapNode[] | undefined,
	typography: TypographyScale,
	out: FlowAtom[],
	diagnostics: IrDiagnostic[],
): void {
	for (const node of nodes ?? []) {
		const type = node.type ?? "unknown";
		if (type === "columnLayout" || type === "asideLayout") {
			throw new CompileIrError(
				type,
				`Layout aninhado não suportado na compilação IR: ${type}`,
			);
		}
		if (type === "column" || type === "aside" || type === "main") {
			throw new CompileIrError(
				type,
				`${type} fora de columnLayout/asideLayout`,
			);
		}
		if (type === "heading") {
			out.push({ kind: "block", block: blockFromHeading(node, typography) });
			continue;
		}
		if (type === "paragraph") {
			out.push({ kind: "block", block: blockFromParagraph(node, typography) });
			continue;
		}
		if (type === "callout") {
			const attrs = node.attrs ?? {};
			const variant = isCalloutVariant(attrs.variant)
				? attrs.variant
				: "conceituacao";
			const customTitle =
				typeof attrs.title === "string" && attrs.title.trim()
					? attrs.title.trim()
					: null;
			const label = customTitle ?? CALLOUT_LABELS[variant];
			const className =
				typeof attrs.className === "string" ? attrs.className : undefined;
			const children: Array<Extract<FlowAtom, { kind: "block" }>> = [
				{
					kind: "block",
					block: calloutLabelBlock(label, typography),
				},
			];
			const inner: FlowAtom[] = [];
			collectFlowAtoms(node.content, typography, inner, diagnostics);
			children.push(...panelChildrenFromAtoms(inner, "callout"));
			out.push({
				kind: "panel",
				chrome: chromeFromClassName(className, calloutChrome(variant)),
				children,
			});
			continue;
		}
		if (type === "figure") {
			const attrs = node.attrs ?? {};
			const src = typeof attrs.src === "string" ? attrs.src.trim() : "";
			const alt = typeof attrs.alt === "string" ? attrs.alt : undefined;
			const captionText =
				typeof attrs.caption === "string" ? attrs.caption.trim() : "";
			const caption = captionText
				? figureCaptionBlock(captionText, typography)
				: undefined;
			if (!src) {
				if (caption) {
					out.push({ kind: "block", block: caption });
				}
				diagnostics.push(
					createDiagnostic(
						"warning",
						"image",
						"Figura sem src omitida na compilação",
					),
				);
				continue;
			}
			out.push({
				kind: "image",
				src,
				...(alt ? { alt } : {}),
				...(caption ? { caption } : {}),
			});
			continue;
		}
		if (type === "activityBlock") {
			const attrs = node.attrs ?? {};
			const title =
				typeof attrs.title === "string" && attrs.title.trim()
					? attrs.title.trim()
					: "Agora é com você";
			const className =
				typeof attrs.className === "string" ? attrs.className : undefined;
			const children: Array<Extract<FlowAtom, { kind: "block" }>> = [
				{ kind: "block", block: activityTitleBlock(title, typography) },
			];
			const inner: FlowAtom[] = [];
			collectFlowAtoms(node.content, typography, inner, diagnostics);
			children.push(...panelChildrenFromAtoms(inner, "activityBlock"));
			const items = Array.isArray(attrs.items)
				? (attrs.items as ActivityItem[])
				: [];
			for (let i = 0; i < items.length; i++) {
				const item = items[i]!;
				const label =
					typeof item.label === "string" ? item.label.trim() : "";
				if (!label) continue;
				children.push({
					kind: "block",
					block: activityItemBlock(label, `${i + 1}.`, typography),
				});
				const lines =
					typeof item.lines === "number" && item.lines > 0
						? Math.min(item.lines, 1)
						: 0;
				for (let j = 0; j < lines; j++) {
					children.push({ kind: "block", block: blankLineBlock(typography) });
				}
			}
			out.push({
				kind: "panel",
				chrome: chromeFromClassName(className, activityChrome()),
				children,
			});
			continue;
		}
		if (type === "bulletList") {
			for (const item of node.content ?? []) {
				if ((item.type ?? "unknown") !== "listItem") {
					throw new CompileIrError(item.type ?? "unknown");
				}
				collectListItemAtoms(item, typography, "•", 12, out, diagnostics);
			}
			continue;
		}
		if (type === "orderedList") {
			let n = 1;
			for (const item of node.content ?? []) {
				if ((item.type ?? "unknown") !== "listItem") {
					throw new CompileIrError(item.type ?? "unknown");
				}
				collectListItemAtoms(
					item,
					typography,
					`${n}.`,
					12,
					out,
					diagnostics,
				);
				n += 1;
			}
			continue;
		}
		if (type === "listItem") {
			throw new CompileIrError(type);
		}
		throw new CompileIrError(type);
	}
}

function asideRatioWidths(ratio: "1-2" | "1-3"): [number, number] {
	return ratio === "1-2" ? [1 / 3, 2 / 3] : [1 / 4, 3 / 4];
}

function flushFlowBuffer(buffer: FlowAtom[], segments: FlowSegment[]): void {
	if (buffer.length > 0) {
		segments.push({ kind: "flow", atoms: [...buffer] });
		buffer.length = 0;
	}
}

function collectFlowSegments(
	nodes: TipTapNode[] | undefined,
	typography: TypographyScale,
	gapMm: number,
): { segments: FlowSegment[]; diagnostics: IrDiagnostic[] } {
	const segments: FlowSegment[] = [];
	const diagnostics: IrDiagnostic[] = [];
	const buffer: FlowAtom[] = [];

	for (const node of nodes ?? []) {
		const type = node.type ?? "unknown";

		if (type === "columnLayout") {
			flushFlowBuffer(buffer, segments);
			const attrs = node.attrs ?? {};
			const columnCount = attrs.columns === 3 ? 3 : 2;
			const widths = normalizeWidths(attrs.widths, columnCount);
			const columns: FlowAtom[][] = [];

			for (const child of node.content ?? []) {
				if ((child.type ?? "unknown") !== "column") {
					throw new CompileIrError(child.type ?? "unknown");
				}
				const colAtoms: FlowAtom[] = [];
				collectFlowAtoms(child.content, typography, colAtoms, diagnostics);
				columns.push(colAtoms);
			}

			if (columns.length !== columnCount) {
				throw new CompileIrError("columnLayout");
			}

			segments.push({
				kind: "columns",
				widths,
				gapMm,
				columns,
			});
			continue;
		}

		if (type === "asideLayout") {
			flushFlowBuffer(buffer, segments);
			const attrs = node.attrs ?? {};
			const side = isAsideSide(attrs.side) ? attrs.side : "left";
			const ratio = isAsideRatio(attrs.ratio) ? attrs.ratio : "1-3";
			const [asideW, mainW] = asideRatioWidths(ratio);

			let asideNode: TipTapNode | undefined;
			let mainNode: TipTapNode | undefined;
			for (const child of node.content ?? []) {
				const childType = child.type ?? "unknown";
				if (childType === "aside") asideNode = child;
				else if (childType === "main") mainNode = child;
				else throw new CompileIrError(childType);
			}
			if (!asideNode || !mainNode) {
				throw new CompileIrError("asideLayout");
			}

			const asideAtoms: FlowAtom[] = [];
			const mainAtoms: FlowAtom[] = [];
			collectFlowAtoms(asideNode.content, typography, asideAtoms, diagnostics);
			collectFlowAtoms(mainNode.content, typography, mainAtoms, diagnostics);

			const columns =
				side === "left"
					? [asideAtoms, mainAtoms]
					: [mainAtoms, asideAtoms];
			const widths =
				side === "left" ? [asideW, mainW] : [mainW, asideW];
			const columnChrome =
				side === "left"
					? [asideChrome(), undefined]
					: [undefined, asideChrome()];

			segments.push({
				kind: "columns",
				widths,
				gapMm,
				columns,
				columnChrome,
			});
			continue;
		}

		if (type === "column" || type === "aside" || type === "main") {
			throw new CompileIrError(type, `${type} fora de columnLayout/asideLayout`);
		}

		collectFlowAtoms([node], typography, buffer, diagnostics);
	}

	flushFlowBuffer(buffer, segments);
	return { segments, diagnostics };
}

function stackFlowAtoms(
	atoms: FlowAtom[],
	band: { x: number; y: number; w: number; h: number },
): { boxes: IrBox[]; diagnostics: IrDiagnostic[]; usedHeightMm: number } {
	const boxes: IrBox[] = [];
	const diagnostics: IrDiagnostic[] = [];
	if (atoms.length === 0) return { boxes, diagnostics, usedHeightMm: 0 };

	let y = band.y;
	const bottom = band.y + band.h;
	let i = 0;
	while (i < atoms.length) {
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

		const atom = atoms[i]!;

		if (atom.kind === "image") {
			const imageH = Math.max(10, estimateImageHeightMm(band.w, remaining));
			const id = nextIrBoxId("flow");
			boxes.push(
				createImageBox({
					id,
					rect: { x: band.x, y, w: band.w, h: imageH },
					src: atom.src,
					...(atom.alt ? { alt: atom.alt } : {}),
				}),
			);
			y += imageH + BOX_GAP_MM;
			i += 1;

			if (atom.caption) {
				const captionH = estimateBlocksMm([atom.caption], band.w);
				const capRemaining = bottom - y;
				if (capRemaining <= 0.5) {
					diagnostics.push(
						createDiagnostic(
							"warning",
							"overflow",
							"Conteúdo ultrapassa a mancha da página",
						),
					);
					break;
				}
				const capId = nextIrBoxId("flow");
				const height = Math.min(captionH, capRemaining);
				boxes.push(
					createTextBox({
						id: capId,
						rect: { x: band.x, y, w: band.w, h: height },
						blocks: [atom.caption],
						overflow: "clip",
					}),
				);
				y += height + BOX_GAP_MM;
			}
			continue;
		}

		if (atom.kind === "panel") {
			const pad = atom.chrome.paddingMm ?? {
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
			};
			const innerW = Math.max(1, band.w - pad.left - pad.right);
			const blocks = atom.children.map((child) => child.block);
			const estimate = estimateBlocksMm(blocks, innerW);
			const outerH = Math.min(estimate + pad.top + pad.bottom, remaining);
			const id = nextIrBoxId("flow");
			boxes.push(
				createTextBox({
					id,
					rect: { x: band.x, y, w: band.w, h: outerH },
					blocks,
					chrome: atom.chrome,
					overflow: "clip",
				}),
			);
			y += outerH + BOX_GAP_MM;
			i += 1;
			if (outerH < estimate + pad.top + pad.bottom) {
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
			continue;
		}

		const chunk: IrBlock[] = [];
		let chunkH = 0;
		while (i < atoms.length && atoms[i]!.kind === "block") {
			const next = atoms[i] as Extract<FlowAtom, { kind: "block" }>;
			const nextH = estimateBlocksMm([next.block], band.w);
			if (chunk.length > 0 && chunkH + BOX_GAP_MM + nextH > remaining) break;
			chunk.push(next.block);
			chunkH += (chunk.length > 1 ? BOX_GAP_MM : 0) + nextH;
			i += 1;
			if (chunkH >= remaining) break;
		}

		if (chunk.length === 0) {
			const forced = atoms[i] as Extract<FlowAtom, { kind: "block" }>;
			chunk.push(forced.block);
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
		if (clipped || (i < atoms.length && bottom - y <= 0.5)) {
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

	if (i < atoms.length && diagnostics.length === 0) {
		diagnostics.push(
			createDiagnostic(
				"warning",
				"overflow",
				"Conteúdo ultrapassa a mancha da página",
			),
		);
	}

	const usedHeightMm =
		boxes.length > 0
			? Math.max(...boxes.map((b) => b.rect.y + b.rect.h)) - band.y
			: 0;

	return { boxes, diagnostics, usedHeightMm };
}

function placeFlowSegments(
	segments: FlowSegment[],
	pageBand: { x: number; y: number; w: number; h: number },
): { boxes: IrBox[]; diagnostics: IrDiagnostic[] } {
	const boxes: IrBox[] = [];
	const diagnostics: IrDiagnostic[] = [];
	let y = pageBand.y;
	const bottom = pageBand.y + pageBand.h;

	for (const segment of segments) {
		if (y >= bottom - 0.5) {
			diagnostics.push(
				createDiagnostic(
					"warning",
					"overflow",
					"Conteúdo ultrapassa a mancha da página",
				),
			);
			break;
		}

		if (segment.kind === "flow") {
			const {
				boxes: placed,
				diagnostics: stackDiags,
				usedHeightMm,
			} = stackFlowAtoms(segment.atoms, {
				x: pageBand.x,
				y,
				w: pageBand.w,
				h: bottom - y,
			});
			boxes.push(...placed);
			diagnostics.push(...stackDiags);
			if (usedHeightMm > 0) y += usedHeightMm + BOX_GAP_MM;
			continue;
		}

		const n = segment.columns.length;
		const gapMm = segment.gapMm;
		const innerW = pageBand.w - gapMm * (n - 1);
		let rowH = 0;

		for (let i = 0; i < n; i++) {
			const colW = segment.widths[i]! * innerW;
			const colX =
				pageBand.x +
				segment.widths.slice(0, i).reduce((sum, w) => sum + w, 0) * innerW +
				i * gapMm;
			const shell = segment.columnChrome?.[i];
			const pad = shell?.paddingMm ?? {
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
			};
			const stackBand = {
				x: colX + pad.left,
				y: y + pad.top,
				w: Math.max(1, colW - pad.left - pad.right),
				h: Math.max(1, bottom - y - pad.top - pad.bottom),
			};
			const {
				boxes: placed,
				diagnostics: stackDiags,
				usedHeightMm,
			} = stackFlowAtoms(segment.columns[i]!, stackBand);
			diagnostics.push(...stackDiags);

			let colUsed = usedHeightMm;
			if (shell) {
				const outerH = usedHeightMm + pad.top + pad.bottom;
				colUsed = Math.max(outerH, pad.top + pad.bottom);
				const shellChrome: IrBoxChrome = {
					...(shell.fill ? { fill: shell.fill } : {}),
					...(shell.radiusMm != null ? { radiusMm: shell.radiusMm } : {}),
					...(shell.border ? { border: shell.border } : {}),
				};
				// Text shell (not shape): diagramador shape strokes ignore border.sides.
				boxes.push(
					createTextBox({
						id: nextIrBoxId("aside"),
						rect: { x: colX, y, w: colW, h: colUsed },
						blocks: [
							{
								type: "paragraph",
								content: [{ type: "text", text: "" }],
							},
						],
						chrome: shellChrome,
						overflow: "clip",
					}),
					...placed,
				);
			} else {
				boxes.push(...placed);
			}
			rowH = Math.max(rowH, colUsed);
		}

		if (rowH > 0) y += rowH + BOX_GAP_MM;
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

	const gapMm = columnGapMm() ?? DEFAULT_COLUMN_GAP_MM;
	const { segments, diagnostics: segmentDiagnostics } = collectFlowSegments(
		page.content,
		typography,
		gapMm,
	);
	const { boxes, diagnostics: placeDiagnostics } = placeFlowSegments(
		segments,
		band,
	);
	const diagnostics = [...segmentDiagnostics, ...placeDiagnostics];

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
