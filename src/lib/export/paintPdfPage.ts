/**
 * Rasterize a single-page PDF into a visible canvas without clearing it first.
 *
 * Native `<object>`/`<iframe>` PDF plugins always flash on URL swap. PDF.js
 * paints offscreen; we `drawImage` onto the visible canvas only when ready.
 *
 * Loaded only from the editor route (`ssr = false`) / client prova UI.
 */
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";

const PDF_WORKER_SRC = "/pdfjs/pdf.worker.min.mjs";

let workerConfigured = false;

function ensurePdfWorker(): void {
	if (workerConfigured) return;
	GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;
	workerConfigured = true;
}

export type PaintPdfPageOptions = {
	/** CSS display size of the sheet (not device pixels). */
	cssWidth: number;
	cssHeight: number;
	signal?: AbortSignal;
};

/**
 * Paint page 1 of `bytes` onto `target` without blanking the previous frame.
 * Resizes the backing store only when dimensions change, and only after the
 * offscreen buffer is ready (then copies in one drawImage).
 */
export async function paintPdfPage(
	bytes: Uint8Array,
	target: HTMLCanvasElement,
	{ cssWidth, cssHeight, signal }: PaintPdfPageOptions,
): Promise<void> {
	ensurePdfWorker();
	throwIfAborted(signal);

	const data = bytes.slice();
	let pdf: PDFDocumentProxy | undefined;
	try {
		pdf = await getDocument({ data, useSystemFonts: true }).promise;
		throwIfAborted(signal);

		const page = await pdf.getPage(1);
		throwIfAborted(signal);

		const base = page.getViewport({ scale: 1 });
		const dpr = window.devicePixelRatio || 1;
		const scale = (cssWidth / base.width) * dpr;
		const viewport = page.getViewport({ scale });

		const offscreen = document.createElement("canvas");
		offscreen.width = Math.max(1, Math.floor(viewport.width));
		offscreen.height = Math.max(1, Math.floor(viewport.height));
		const offCtx = offscreen.getContext("2d", { alpha: false });
		if (!offCtx) {
			throw new Error("Could not create offscreen 2D context");
		}
		offCtx.fillStyle = "#ffffff";
		offCtx.fillRect(0, 0, offscreen.width, offscreen.height);

		const task = page.render({ canvas: offscreen, viewport });
		const onAbort = () => task.cancel();
		signal?.addEventListener("abort", onAbort, { once: true });
		try {
			await task.promise;
		} catch (cause) {
			throwIfAborted(signal);
			const name =
				cause && typeof cause === "object" && "name" in cause
					? String((cause as { name: unknown }).name)
					: "";
			if (name === "RenderingCancelledException") {
				throw new DOMException("Aborted", "AbortError");
			}
			throw cause;
		} finally {
			signal?.removeEventListener("abort", onAbort);
		}
		throwIfAborted(signal);

		const pixelW = offscreen.width;
		const pixelH = offscreen.height;
		if (target.width !== pixelW || target.height !== pixelH) {
			target.width = pixelW;
			target.height = pixelH;
		}
		target.style.width = `${cssWidth}px`;
		target.style.height = `${cssHeight}px`;

		const ctx = target.getContext("2d", { alpha: false });
		if (!ctx) {
			throw new Error("Could not create target 2D context");
		}
		ctx.drawImage(offscreen, 0, 0);
	} finally {
		if (pdf) {
			await pdf.cleanup().catch(() => undefined);
			await pdf.loadingTask.destroy().catch(() => undefined);
		}
	}
}

function throwIfAborted(signal?: AbortSignal): void {
	if (signal?.aborted) {
		throw new DOMException("Aborted", "AbortError");
	}
}
