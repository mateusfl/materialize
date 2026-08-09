import type { JSONContent } from "@tiptap/core";
import { CompileIrError } from "$lib/ir/errors";
import { compileToIr } from "$lib/ir/compile";
import { lowerIrToDiagramador } from "$lib/ir/lower";
import type { IrBox, IrDocument } from "$lib/ir/types";
import {
	DiagramadorClientError,
	DiagramadorImageError,
	pruneDiagramadorImageCache,
	registerDiagramadorImage,
	renderDiagramadorPdf,
} from "./diagramadorClient";
import { runExportJob } from "./job";

export type ExportPdfResult = {
	bytes: Uint8Array;
	filename: string;
};

export type ExportPdfErrorCode = "unsupported" | "image" | "wasm" | "unknown";

export class ExportPdfError extends Error {
	readonly code: ExportPdfErrorCode;

	constructor(code: ExportPdfErrorCode, message: string, cause?: unknown) {
		super(message, cause !== undefined ? { cause } : undefined);
		this.name = "ExportPdfError";
		this.code = code;
	}
}

function collectImageSrcs(ir: IrDocument): string[] {
	const srcs = new Set<string>();
	const visit = (box: IrBox) => {
		if (box.kind === "image" && box.src.trim()) srcs.add(box.src);
	};
	for (const page of ir.pages) {
		for (const box of page.boxes) visit(box);
	}
	return [...srcs];
}

async function renderIrPdf(ir: IrDocument): Promise<Uint8Array> {
	const srcs = collectImageSrcs(ir);
	pruneDiagramadorImageCache(srcs);
	for (const src of srcs) {
		await registerDiagramadorImage(src, src);
	}
	const document = lowerIrToDiagramador(ir);
	const bytes = await renderDiagramadorPdf(JSON.stringify(document));
	if (!bytes?.byteLength) {
		throw new ExportPdfError("wasm", "PDF render returned empty bytes");
	}
	return bytes;
}

function mapExportCause(cause: unknown): never {
	if (cause instanceof ExportPdfError) throw cause;
	if (cause instanceof CompileIrError) {
		throw new ExportPdfError("unsupported", cause.message, cause);
	}
	if (cause instanceof DiagramadorImageError) {
		throw new ExportPdfError("image", cause.message, cause);
	}
	if (cause instanceof DiagramadorClientError) {
		throw new ExportPdfError("wasm", cause.message, cause);
	}
	throw new ExportPdfError(
		"unknown",
		cause instanceof Error ? cause.message : "Export failed",
		cause,
	);
}

/**
 * TipTap → IR → diagramador → PDF. Same pipeline as print proof.
 */
export async function exportDocumentPdf(
	tiptapJson: JSONContent | unknown,
): Promise<ExportPdfResult> {
	return runExportJob(async () => {
		try {
			const ir = compileToIr(tiptapJson as JSONContent);
			const bytes = await renderIrPdf(ir);
			return { bytes, filename: "materialize-export.pdf" };
		} catch (cause) {
			mapExportCause(cause);
		}
	});
}

/** Render an already-compiled IR document to PDF (inside a job). */
export async function exportIrDocumentPdf(
	ir: IrDocument,
): Promise<ExportPdfResult> {
	return runExportJob(async () => {
		try {
			const bytes = await renderIrPdf(ir);
			return { bytes, filename: "materialize-export.pdf" };
		} catch (cause) {
			mapExportCause(cause);
		}
	});
}

export function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
	const copy = new Uint8Array(bytes);
	const blob = new Blob([copy], { type: "application/pdf" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
