import {
	IR_A4_HEIGHT_MM,
	IR_A4_WIDTH_MM,
	IR_SCHEMA_VERSION,
	type IrBox,
	type IrChromeZone,
	type IrDiagnostic,
	type IrDiagnosticLevel,
	type IrDocument,
	type IrImageBox,
	type IrMarginMm,
	type IrPage,
	type IrRectMm,
	type IrShapeBox,
	type IrTextBox,
	type IrBlock,
} from "./types";

const DEFAULT_MARGIN_MM: IrMarginMm = {
	top: 5,
	right: 5,
	bottom: 10,
	left: 5,
};

let boxSeq = 0;

export function resetIrIdSequence(): void {
	boxSeq = 0;
}

export function nextIrBoxId(prefix = "b"): string {
	boxSeq += 1;
	return `${prefix}-${boxSeq}`;
}

export function createDiagnostic(
	level: IrDiagnosticLevel,
	code: string,
	message: string,
	targetId?: string,
): IrDiagnostic {
	return { level, code, message, ...(targetId ? { targetId } : {}) };
}

export function createTextBox(
	partial: Omit<IrTextBox, "kind"> & { kind?: "text" },
): IrTextBox {
	return {
		id: partial.id,
		kind: "text",
		rect: { ...partial.rect },
		blocks: partial.blocks,
		...(partial.chrome ? { chrome: partial.chrome } : {}),
		...(partial.overflow ? { overflow: partial.overflow } : {}),
	};
}

export function createImageBox(
	partial: Omit<IrImageBox, "kind"> & { kind?: "image" },
): IrImageBox {
	return {
		id: partial.id,
		kind: "image",
		rect: { ...partial.rect },
		src: partial.src,
		...(partial.alt !== undefined ? { alt: partial.alt } : {}),
		...(partial.chrome ? { chrome: partial.chrome } : {}),
	};
}

export function createShapeBox(
	partial: Omit<IrShapeBox, "kind"> & { kind?: "shape" },
): IrShapeBox {
	return {
		id: partial.id,
		kind: "shape",
		rect: { ...partial.rect },
		chrome: partial.chrome,
	};
}

export function createIrPage(partial: {
	id: string;
	widthMm?: number;
	heightMm?: number;
	marginMm?: IrMarginMm;
	header?: IrChromeZone;
	footer?: IrChromeZone;
	boxes?: IrBox[];
	diagnostics?: IrDiagnostic[];
}): IrPage {
	return {
		id: partial.id,
		widthMm: partial.widthMm ?? IR_A4_WIDTH_MM,
		heightMm: partial.heightMm ?? IR_A4_HEIGHT_MM,
		marginMm: partial.marginMm
			? { ...partial.marginMm }
			: { ...DEFAULT_MARGIN_MM },
		...(partial.header ? { header: partial.header } : {}),
		...(partial.footer ? { footer: partial.footer } : {}),
		boxes: partial.boxes ?? [],
		...(partial.diagnostics?.length
			? { diagnostics: partial.diagnostics }
			: {}),
	};
}

export function createIrDocument(partial: {
	pages: IrPage[];
	diagnostics?: IrDiagnostic[];
}): IrDocument {
	return {
		schemaVersion: IR_SCHEMA_VERSION,
		pages: partial.pages,
		...(partial.diagnostics?.length
			? { diagnostics: partial.diagnostics }
			: {}),
	};
}

export function rectMm(
	x: number,
	y: number,
	w: number,
	h: number,
): IrRectMm {
	return { x, y, w, h };
}

export function paragraphBlock(
	text: string,
	style?: IrBlock["style"],
): IrBlock {
	return {
		type: "paragraph",
		content: [{ type: "text", text }],
		...(style ? { style } : {}),
	};
}
