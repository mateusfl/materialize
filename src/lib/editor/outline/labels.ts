import type { Node as PMNode } from "@tiptap/pm/model";
import {
	isFreeformMode,
	normalizeFreeformKind,
} from "$lib/editor/freeform/geometry";

const TYPE_LABELS: Record<string, string> = {
	columnLayout: "Colunas",
	column: "Coluna",
	asideLayout: "Seção com lateral",
	aside: "Lateral",
	main: "Principal",
	callout: "Destaque",
	activityBlock: "Atividade",
	paragraph: "Parágrafo",
	heading: "Título",
	figure: "Figura",
	bulletList: "Lista",
	orderedList: "Lista numerada",
	listItem: "Item",
	blockquote: "Citação",
	codeBlock: "Código",
	horizontalRule: "Linha",
	freeformBlock: "Bloco",
};

const MAX_PREVIEW = 40;

export function truncateLabel(text: string, max = MAX_PREVIEW): string {
	const cleaned = text.replace(/\s+/g, " ").trim();
	if (!cleaned) return "";
	if (cleaned.length <= max) return cleaned;
	return `${cleaned.slice(0, max - 1)}…`;
}

export function labelForPage(index1: number, mode: unknown): string {
	const base = `Página ${index1}`;
	return isFreeformMode(mode) ? `${base} (livre)` : base;
}

export function labelForBranchType(typeName: string): string {
	return TYPE_LABELS[typeName] ?? typeName;
}

export function labelForLeafNode(node: PMNode): string {
	if (node.type.name === "freeformBlock") {
		const kind = normalizeFreeformKind(node.attrs.kind);
		if (kind === "image") {
			const alt = String(node.attrs.alt ?? "").trim();
			return alt ? truncateLabel(alt) : "Imagem";
		}
		const text = String(node.attrs.text ?? "").trim();
		return text ? truncateLabel(text) : "Texto";
	}

	if (node.type.name === "heading") {
		const preview = truncateLabel(node.textContent);
		const level = Number(node.attrs.level) || 1;
		return preview ? `H${level}: ${preview}` : `Título ${level}`;
	}

	const preview = truncateLabel(node.textContent);
	if (preview) return preview;

	return TYPE_LABELS[node.type.name] ?? node.type.name;
}
