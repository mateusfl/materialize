import { DIAGRAMADOR_FONT_FAMILY } from "./constants";
import { imageDimensions } from "./imageSize";
/**
 * Lazy WebAssembly client for the diagramador engine (sibling material-editor).
 */

import init, {
	addFont,
	addImage,
	clearResources,
	layoutJson as wasmLayoutJson,
	renderPdf as wasmRenderPdf,
	setDefaultFamily,
} from "./wasm/diagramador.js";

/** Static Roboto faces — weights used by page typography + bold/italic marks. */
const FONT_FACES: { file: string; weight: number; italic: boolean }[] = [
	{ file: "Roboto-Regular.ttf", weight: 400, italic: false },
	{ file: "Roboto-Medium.ttf", weight: 500, italic: false },
	{ file: "Roboto-Bold.ttf", weight: 700, italic: false },
	{ file: "Roboto-Italic.ttf", weight: 400, italic: true },
	{ file: "Roboto-BoldItalic.ttf", weight: 700, italic: true },
];

let ready: Promise<void> | null = null;
let fontsLoaded = false;

export class DiagramadorClientError extends Error {
	readonly code = "wasm" as const;

	constructor(message: string, cause?: unknown) {
		super(message, cause !== undefined ? { cause } : undefined);
		this.name = "DiagramadorClientError";
	}
}

async function loadFontBytes(file: string): Promise<Uint8Array> {
	const url = `/fonts/${file}`;
	const response = await fetch(url);
	if (!response.ok) {
		throw new DiagramadorClientError(
			`Failed to fetch font ${file} (${response.status})`,
		);
	}
	return new Uint8Array(await response.arrayBuffer());
}

/**
 * Initialize WASM once and register Roboto faces under family `corpo`.
 */
export async function ensureDiagramadorReady(): Promise<void> {
	if (!ready) {
		ready = (async () => {
			try {
				await init();
			} catch (cause) {
				ready = null;
				throw new DiagramadorClientError(
					"Failed to load diagramador WASM",
					cause,
				);
			}
			clearResources();
			fontsLoaded = false;
			try {
				for (const face of FONT_FACES) {
					const bytes = await loadFontBytes(face.file);
					addFont(DIAGRAMADOR_FONT_FAMILY, bytes, face.weight, face.italic);
				}
				setDefaultFamily(DIAGRAMADOR_FONT_FAMILY);
				fontsLoaded = true;
			} catch (cause) {
				ready = null;
				fontsLoaded = false;
				if (cause instanceof DiagramadorClientError) throw cause;
				throw new DiagramadorClientError(
					"Failed to register fonts for PDF export",
					cause,
				);
			}
		})();
	}
	await ready;
	if (!fontsLoaded) {
		throw new DiagramadorClientError("Fonts were not registered");
	}
}

export function diagramadorFontFamily(): string {
	return DIAGRAMADOR_FONT_FAMILY;
}

/**
 * Fetch an image (data URL, same-origin path, or CORS-permitted remote),
 * register it under `key` in the WASM engine for use by image frames, and
 * return its natural dimensions so layout can size the frame by aspect ratio.
 */
export async function registerDiagramadorImage(
	key: string,
	src: string,
): Promise<{ w: number; h: number } | null> {
	await ensureDiagramadorReady();
	try {
		const bytes = await fetchImageBytes(src);
		addImage(key, bytes);
		return imageDimensions(bytes);
	} catch (cause) {
		if (cause instanceof DiagramadorClientError) throw cause;
		throw new DiagramadorClientError(
			`Failed to register image ${src}`,
			cause,
		);
	}
}

async function fetchImageBytes(src: string): Promise<Uint8Array> {
	if (src.startsWith("data:")) {
		const base64 = src.slice(src.indexOf(",") + 1);
		const bin = atob(base64);
		const bytes = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
		return bytes;
	}
	const response = await fetch(src);
	if (!response.ok) {
		throw new DiagramadorClientError(
			`Failed to fetch image ${src} (${response.status})`,
		);
	}
	return new Uint8Array(await response.arrayBuffer());
}

/** Render a diagramador Document JSON string to PDF bytes. */
export async function renderDiagramadorPdf(
	documentJson: string,
): Promise<Uint8Array> {
	await ensureDiagramadorReady();
	try {
		return wasmRenderPdf(documentJson);
	} catch (cause) {
		throw new DiagramadorClientError("diagramador renderPdf failed", cause);
	}
}

/**
 * Lay a document out and return the DisplayList JSON — the measurement
 * oracle for the two-pass export (see measure.ts).
 */
export async function layoutDiagramadorJson(
	documentJson: string,
): Promise<string> {
	await ensureDiagramadorReady();
	try {
		return wasmLayoutJson(documentJson);
	} catch (cause) {
		throw new DiagramadorClientError("diagramador layoutJson failed", cause);
	}
}
