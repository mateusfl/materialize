import {
	CALLOUT_LABELS,
	CALLOUT_VARIANTS,
	type CalloutVariant,
} from "../types";
import type { BlockConfigSchema } from "./types";

export const FIGURE_CONFIG_SCHEMA = {
	nodeType: "figure",
	title: "Configurar figura",
	description: "URL, texto alternativo e legenda da imagem.",
	fields: [
		{
			key: "src",
			attr: "src",
			group: "content",
			control: "text",
			label: "URL da imagem",
			required: false,
			default: "",
			placeholder: "https://...",
		},
		{
			key: "alt",
			attr: "alt",
			group: "content",
			control: "text",
			label: "Texto alternativo (obrigatório)",
			required: true,
			default: "",
			placeholder: "Descreva a imagem",
		},
		{
			key: "caption",
			attr: "caption",
			group: "content",
			control: "text",
			label: "Legenda (opcional)",
			required: false,
			default: "",
			placeholder: "Figura 1 — ...",
		},
	],
} as const satisfies BlockConfigSchema;

export const CALLOUT_CONFIG_SCHEMA = {
	nodeType: "callout",
	title: "Configurar callout",
	description: "Variante e título do destaque pedagógico.",
	fields: [
		{
			key: "variant",
			attr: "variant",
			group: "content",
			control: "enum",
			label: "Variante",
			required: true,
			default: "conceituacao",
			enumValues: CALLOUT_VARIANTS.map((value) => ({
				value,
				label: CALLOUT_LABELS[value as CalloutVariant],
			})),
		},
		{
			key: "title",
			attr: "title",
			group: "content",
			control: "text",
			label: "Título",
			required: false,
			default: "",
			placeholder: "Deixe vazio para usar o rótulo da variante",
		},
	],
} as const satisfies BlockConfigSchema;

export const BLOCK_CONFIG_SCHEMAS = {
	figure: FIGURE_CONFIG_SCHEMA,
	callout: CALLOUT_CONFIG_SCHEMA,
} as const satisfies Record<string, BlockConfigSchema>;

export type BlockConfigNodeType = keyof typeof BLOCK_CONFIG_SCHEMAS;

export function getBlockConfigSchema(
	nodeType: string,
): BlockConfigSchema | undefined {
	if (nodeType in BLOCK_CONFIG_SCHEMAS) {
		return BLOCK_CONFIG_SCHEMAS[nodeType as BlockConfigNodeType];
	}
	return undefined;
}
