import { createIrDocument } from "$lib/ir/factories";
import { lowerIrToDiagramador } from "$lib/ir/lower";
import type { IrDocument, IrPage } from "$lib/ir/types";
import {
	DiagramadorClientError,
	DiagramadorImageError,
	pruneDiagramadorImageCache,
	registerDiagramadorImage,
	renderDiagramadorPdf,
} from "./diagramadorClient";
import { runExportJob } from "./job";

export type ProofPagePdf = {
	pageId: string;
	bytes: Uint8Array;
};

export class ProofRenderError extends Error {
	readonly code: "image" | "wasm" | "unknown";

	constructor(
		code: "image" | "wasm" | "unknown",
		message: string,
		cause?: unknown,
	) {
		super(message, cause !== undefined ? { cause } : undefined);
		this.name = "ProofRenderError";
		this.code = code;
	}
}

function imageSrcsOnPage(page: IrPage): string[] {
	return page.boxes
		.filter((b) => b.kind === "image")
		.map((b) => b.src)
		.filter((src) => src.trim().length > 0);
}

function collectImageSrcs(ir: IrDocument): string[] {
	const srcs = new Set<string>();
	for (const page of ir.pages) {
		for (const src of imageSrcsOnPage(page)) srcs.add(src);
	}
	return [...srcs];
}

/**
 * One PDF Uint8Array per IrPage — stackable proof sheets matching editor pages.
 */
export async function renderProofPages(
	ir: IrDocument,
): Promise<ProofPagePdf[]> {
	return runExportJob(async () => {
		const results: ProofPagePdf[] = [];
		try {
			const allSrcs = collectImageSrcs(ir);
			pruneDiagramadorImageCache(allSrcs);
			for (const src of allSrcs) {
				await registerDiagramadorImage(src, src);
			}
			for (const page of ir.pages) {
				const single = createIrDocument({ pages: [page] });
				const document = lowerIrToDiagramador(single);
				const bytes = await renderDiagramadorPdf(JSON.stringify(document));
				if (!bytes?.byteLength) {
					throw new ProofRenderError(
						"wasm",
						`PDF vazio para página ${page.id}`,
					);
				}
				results.push({ pageId: page.id, bytes });
			}
			return results;
		} catch (cause) {
			if (cause instanceof ProofRenderError) throw cause;
			if (cause instanceof DiagramadorImageError) {
				throw new ProofRenderError("image", cause.message, cause);
			}
			if (cause instanceof DiagramadorClientError) {
				throw new ProofRenderError("wasm", cause.message, cause);
			}
			throw new ProofRenderError(
				"unknown",
				cause instanceof Error ? cause.message : "Proof render failed",
				cause,
			);
		}
	});
}
