/**
 * Page intermediate representation (IR) — visual authority for proof preview and PDF.
 * Units: millimeters for page geometry unless noted.
 */

export type IrLengthMm = number;

export type IrDiagnosticLevel = "info" | "warning" | "error";

export type IrDiagnostic = {
	level: IrDiagnosticLevel;
	code: string;
	message: string;
	/** Optional stable id of the box or page region. */
	targetId?: string;
};

export type IrTextStyle = {
	fontFamily: string;
	fontSizePt: number;
	fontWeight: number;
	fontStyle?: "normal" | "italic";
	lineHeight?: number;
	color?: string;
	underline?: boolean;
	strikethrough?: boolean;
};

/** Inline run — keep close to TipTap marks we care about for print. */
export type IrInline =
	| { type: "text"; text: string; style?: Partial<IrTextStyle> }
	| { type: "break" };

export type IrParagraph = {
	type: "paragraph";
	content: IrInline[];
	style?: Partial<IrTextStyle> & {
		align?: "left" | "center" | "right" | "justify";
		spaceAfterPt?: number;
		indentLeftPt?: number;
	};
	marker?: { text: string; hanging?: boolean };
};

export type IrBlock = IrParagraph;

export type IrRectMm = {
	x: IrLengthMm;
	y: IrLengthMm;
	w: IrLengthMm;
	h: IrLengthMm;
};

/**
 * Fill, border, radius, padding on a frame (diagramador paints on the frame).
 * Border `sides` must list all four edges — WASM defaults omitted keys to true.
 */
export type IrBoxChrome = {
	fill?: string;
	radiusMm?: number;
	paddingMm?: { top: number; right: number; bottom: number; left: number };
	border?: {
		widthMm: number;
		color: string;
		style?: "solid" | "dashed" | "dotted";
		sides?: {
			top: boolean;
			right: boolean;
			bottom: boolean;
			left: boolean;
		};
	};
};

export type IrTextBox = {
	id: string;
	kind: "text";
	rect: IrRectMm;
	blocks: IrBlock[];
	chrome?: IrBoxChrome;
	overflow?: "clip" | "visible";
};

export type IrImageBox = {
	id: string;
	kind: "image";
	rect: IrRectMm;
	/** Resource key after register, or unresolved src for the loader. */
	src: string;
	alt?: string;
	chrome?: IrBoxChrome;
};

/** Vector rect behind column shells (aside wash) — no text/image content. */
export type IrShapeBox = {
	id: string;
	kind: "shape";
	rect: IrRectMm;
	chrome: IrBoxChrome;
};

export type IrBox = IrTextBox | IrImageBox | IrShapeBox;

export type IrChromeZone = {
	left?: string;
	center?: string;
	right?: string;
};

export type IrMarginMm = {
	top: IrLengthMm;
	right: IrLengthMm;
	bottom: IrLengthMm;
	left: IrLengthMm;
};

export type IrPage = {
	id: string;
	/** Media box size in mm (A4 = 210×297). */
	widthMm: IrLengthMm;
	heightMm: IrLengthMm;
	/** Resolved page margins — used to place chrome L/C/R frames on lower. */
	marginMm: IrMarginMm;
	header?: IrChromeZone;
	footer?: IrChromeZone;
	boxes: IrBox[];
	diagnostics?: IrDiagnostic[];
};

export type IrDocument = {
	schemaVersion: 1;
	pages: IrPage[];
	diagnostics?: IrDiagnostic[];
};

export const IR_SCHEMA_VERSION = 1 as const;
export const IR_A4_WIDTH_MM = 210;
export const IR_A4_HEIGHT_MM = 297;
