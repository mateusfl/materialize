import type { JSONContent } from "@tiptap/core";
import {
	ACTIVITY_DEFAULT_CLASS_NAME,
	CALLOUT_VARIANT_CLASS_NAME,
	FIGURE_DEFAULT_CLASS_NAME,
} from "./blockStyle";
import { CALLOUT_LABELS, CALLOUT_VARIANTS, type CalloutVariant } from "./types";

export type BlockCatalogEntry = {
	id: string;
	label: string;
	hint: string;
	nodeType: string;
	createContent: () => JSONContent;
	/**
	 * Parent node types this block may be inserted into. Only needed where the
	 * schema is more permissive than the layout can handle.
	 */
	allowedParents?: readonly string[];
};

const CALLOUT_HINTS: Record<CalloutVariant, string> = {
	objetivo: "Metas da seção",
	conceituacao: "Definição / conceito",
	glossario: "Vocabulário",
	atencao: "Alerta ao aluno",
	dica: "Orientação rápida",
};

function createCalloutContent(variant: CalloutVariant): JSONContent {
	return {
		type: "callout",
		attrs: {
			variant,
			className: CALLOUT_VARIANT_CLASS_NAME[variant],
		},
		content: [{ type: "paragraph" }],
	};
}

function createAsideLayoutContent(): JSONContent {
	return {
		type: "asideLayout",
		attrs: { side: "left", ratio: "1-3" },
		content: [
			{ type: "aside", content: [{ type: "paragraph" }] },
			{ type: "main", content: [{ type: "paragraph" }] },
		],
	};
}

const CALLOUT_ENTRIES: BlockCatalogEntry[] = CALLOUT_VARIANTS.map(
	(variant) => ({
		id: `callout-${variant}`,
		label: CALLOUT_LABELS[variant],
		hint: CALLOUT_HINTS[variant],
		nodeType: "callout",
		createContent: () => createCalloutContent(variant),
	}),
);

const TEXT_ENTRIES: BlockCatalogEntry[] = [
	{
		id: "paragraph",
		label: "Parágrafo",
		hint: "Texto corrido",
		nodeType: "paragraph",
		createContent: () => ({ type: "paragraph" }),
	},
	{
		id: "heading-1",
		label: "Título H1",
		hint: "Título principal",
		nodeType: "heading",
		createContent: () => ({ type: "heading", attrs: { level: 1 } }),
	},
	{
		id: "heading-2",
		label: "Título H2",
		hint: "Subtítulo",
		nodeType: "heading",
		createContent: () => ({ type: "heading", attrs: { level: 2 } }),
	},
	{
		id: "heading-3",
		label: "Título H3",
		hint: "Subseção",
		nodeType: "heading",
		createContent: () => ({ type: "heading", attrs: { level: 3 } }),
	},
	{
		id: "bulletList",
		label: "Lista com marcadores",
		hint: "Itens não ordenados",
		nodeType: "bulletList",
		createContent: () => ({
			type: "bulletList",
			content: [{ type: "listItem", content: [{ type: "paragraph" }] }],
		}),
	},
	{
		id: "orderedList",
		label: "Lista numerada",
		hint: "Itens ordenados",
		nodeType: "orderedList",
		createContent: () => ({
			type: "orderedList",
			content: [{ type: "listItem", content: [{ type: "paragraph" }] }],
		}),
	},
];

const PEDAGOGICAL_ENTRIES: BlockCatalogEntry[] = [
	...CALLOUT_ENTRIES,
	{
		id: "figure",
		label: "Figura",
		hint: "Imagem com legenda e alt",
		nodeType: "figure",
		createContent: () => ({
			type: "figure",
			attrs: {
				src: "",
				alt: "",
				caption: "",
				className: FIGURE_DEFAULT_CLASS_NAME,
			},
		}),
	},
	{
		id: "activityBlock",
		label: "Atividade",
		hint: "Enunciado e itens abertos",
		nodeType: "activityBlock",
		createContent: () => ({
			type: "activityBlock",
			attrs: {
				title: "Agora é com você",
				className: ACTIVITY_DEFAULT_CLASS_NAME,
				items: [
					{
						id: crypto.randomUUID(),
						type: "open",
						label: "",
						lines: 2,
					},
				],
			},
			content: [{ type: "paragraph" }],
		}),
	},
	{
		id: "asideLayout",
		label: "Seção com lateral",
		hint: "Coluna curta ao lado do fluxo principal",
		nodeType: "asideLayout",
		createContent: createAsideLayoutContent,
		// Only in the page's full-width flow — inside a column or another
		// container the narrow lateral collapses past readability.
		allowedParents: ["page"],
	},
	{
		id: "resizableColumns",
		label: "Colunas redimensionáveis",
		hint: "Duas colunas com divisor arrastável (Notion)",
		nodeType: "columnLayout",
		createContent: () => ({
			type: "columnLayout",
			attrs: {
				columns: 2,
				widths: [0.5, 0.5],
				resizable: true,
			},
			content: [
				{ type: "column", content: [{ type: "paragraph" }] },
				{ type: "column", content: [{ type: "paragraph" }] },
			],
		}),
		allowedParents: ["page"],
	},
];

export type BlockCatalogGroup = {
	id: string;
	label: string;
	entries: BlockCatalogEntry[];
};

/** Insertable block types shown in the drag-handle menu, grouped for display. */
export const BLOCK_CATALOG_GROUPS: BlockCatalogGroup[] = [
	{ id: "text", label: "Inserir", entries: TEXT_ENTRIES },
	{
		id: "pedagogical",
		label: "Blocos pedagógicos",
		entries: PEDAGOGICAL_ENTRIES,
	},
];
