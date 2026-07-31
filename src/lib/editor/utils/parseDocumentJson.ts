import type { JSONContent } from "@tiptap/core";

export type ParseDocumentJsonResult =
	| { ok: true; doc: JSONContent }
	| { ok: false; error: string };

/** Parse and lightly validate a TipTap document JSON string. */
export function parseDocumentJson(raw: string): ParseDocumentJsonResult {
	const trimmed = raw.trim();
	if (!trimmed) {
		return { ok: false, error: "Cole ou selecione um JSON não vazio." };
	}

	let parsed: unknown;
	try {
		parsed = JSON.parse(trimmed);
	} catch {
		return { ok: false, error: "JSON inválido — não foi possível fazer o parse." };
	}

	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
		return { ok: false, error: "O JSON deve ser um objeto TipTap." };
	}

	const doc = parsed as JSONContent;
	if (doc.type !== "doc") {
		return {
			ok: false,
			error: 'Documento TipTap inválido: o campo "type" deve ser "doc".',
		};
	}

	return { ok: true, doc };
}
