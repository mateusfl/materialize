/** Minimal diagramador Document types used by the PDF export. */

export type Len = number | string;

export type DiagramadorStyle = {
	fontFamily?: string;
	fontSize?: Len;
	fontWeight?: number | string;
	fontStyle?: "normal" | "italic" | "oblique";
	color?: string;
	/** Painted behind the text run (highlight / inline code wash). */
	background?: string;
	lineHeight?: number | string;
	textAlign?: "left" | "center" | "right" | "justify";
	underline?: boolean;
	strikethrough?: boolean;
	indentLeft?: Len;
	spaceBefore?: Len;
	spaceAfter?: Len;
};

export type DiagramadorInline = {
	type: "text";
	text: string;
	style?: DiagramadorStyle;
};

export type DiagramadorMarker = {
	text: string;
	/** Wrapped lines align with the text, not with the marker. */
	hanging?: boolean;
};

export type DiagramadorParagraph = {
	type: "paragraph";
	content: DiagramadorInline[] | string;
	style?: DiagramadorStyle;
	marker?: DiagramadorMarker;
};

export type DiagramadorRule = {
	type: "rule";
	thickness?: Len;
	color?: string;
	style?: DiagramadorStyle;
};

export type DiagramadorSpacer = {
	type: "spacer";
	size: Len;
};

export type DiagramadorBlock =
	| DiagramadorParagraph
	| DiagramadorRule
	| DiagramadorSpacer;

export type DiagramadorFrameBorder = {
	width: Len;
	color: string;
	style?: "solid" | "dashed" | "dotted";
	sides?: { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean };
};

export type DiagramadorFrameChrome = {
	fill?: string;
	/** Corner radius in points (diagramador deserializes `f64`, not Len). */
	radius?: number;
	padding?:
		| Len
		| [Len, Len, Len, Len]
		| { top?: Len; right?: Len; bottom?: Len; left?: Len };
	border?: DiagramadorFrameBorder;
};

export type DiagramadorTextFrame = DiagramadorFrameChrome & {
	id?: string;
	type: "text";
	rect: [Len, Len, Len, Len];
	blocks: DiagramadorBlock[];
	style?: DiagramadorStyle;
	overflow?: "clip" | "visible" | "grow";
	columns?: number;
	columnGap?: Len;
};

export type DiagramadorImageFrame = {
	id?: string;
	type: "image";
	src: string;
	rect: [Len, Len, Len, Len];
	fit?: "contain" | "cover" | "stretch" | "none";
};

export type DiagramadorShapeFrame = DiagramadorFrameChrome & {
	id?: string;
	type: "shape";
	shape?: "rect";
	rect: [Len, Len, Len, Len];
};

export type DiagramadorFrame =
	| DiagramadorTextFrame
	| DiagramadorImageFrame
	| DiagramadorShapeFrame;

export type DiagramadorPage = {
	frames: DiagramadorFrame[];
};

export type DiagramadorDocument = {
	meta?: { title?: string; language?: string };
	page: {
		size: "A4" | string;
		margins?: Len | [Len, Len, Len, Len] | string;
	};
	style?: DiagramadorStyle;
	pages: DiagramadorPage[];
};
