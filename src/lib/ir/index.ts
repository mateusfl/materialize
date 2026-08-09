export type {
	IrBlock,
	IrBox,
	IrBoxChrome,
	IrChromeZone,
	IrDiagnostic,
	IrDiagnosticLevel,
	IrDocument,
	IrImageBox,
	IrInline,
	IrLengthMm,
	IrMarginMm,
	IrPage,
	IrParagraph,
	IrRectMm,
	IrShapeBox,
	IrTextBox,
	IrTextStyle,
} from "./types";

export {
	IR_A4_HEIGHT_MM,
	IR_A4_WIDTH_MM,
	IR_SCHEMA_VERSION,
} from "./types";

export { CompileIrError } from "./errors";

export {
	createDiagnostic,
	createImageBox,
	createIrDocument,
	createIrPage,
	createShapeBox,
	createTextBox,
	nextIrBoxId,
	paragraphBlock,
	rectMm,
	resetIrIdSequence,
} from "./factories";

export { compileToIr } from "./compile";
export {
	activityChrome,
	asideChrome,
	calloutChrome,
	chromeFromClassName,
} from "./blockChrome";
export { lowerIrToDiagramador } from "./lower";
