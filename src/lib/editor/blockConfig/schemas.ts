import {
	ASIDE_RATIO_LABELS,
	ASIDE_RATIOS,
	ASIDE_SIDE_LABELS,
	ASIDE_SIDES,
	CALLOUT_LABELS,
	CALLOUT_VARIANTS,
	type AsideRatio,
	type AsideSide,
	type CalloutVariant,
} from "../types";
import type { BlockConfigField, BlockConfigSchema } from "./types";

/** Shared style attr — edited via BlockStyleSection, not BlockConfigForm. */
const CLASS_NAME_FIELD = {
	key: "className",
	attr: "className",
	group: "style",
	control: "text",
	label: "Estilo",
	required: false,
	default: "",
} as const satisfies BlockConfigField;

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
		CLASS_NAME_FIELD,
	],
} as const satisfies BlockConfigSchema;

export const CALLOUT_CONFIG_SCHEMA = {
	nodeType: "callout",
	title: "Configurar callout",
	description: "Variante, título e aparência do destaque pedagógico.",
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
		CLASS_NAME_FIELD,
	],
} as const satisfies BlockConfigSchema;

export const ACTIVITY_CONFIG_SCHEMA = {
	nodeType: "activityBlock",
	title: "Configurar atividade",
	description: "Título e itens abertos da atividade.",
	fields: [
		{
			key: "title",
			attr: "title",
			group: "content",
			control: "text",
			label: "Título",
			required: false,
			default: "Agora é com você",
			placeholder: "Título da atividade",
		},
		CLASS_NAME_FIELD,
	],
} as const satisfies BlockConfigSchema;

export const ASIDE_CONFIG_SCHEMA = {
	nodeType: "asideLayout",
	title: "Configurar seção com lateral",
	description: "Lado e proporção da coluna lateral.",
	fields: [
		{
			key: "side",
			attr: "side",
			group: "content",
			control: "enum",
			label: "Lado da lateral",
			required: true,
			default: "left",
			enumValues: ASIDE_SIDES.map((value) => ({
				value,
				label: ASIDE_SIDE_LABELS[value as AsideSide],
			})),
		},
		{
			key: "ratio",
			attr: "ratio",
			group: "content",
			control: "enum",
			label: "Proporção",
			required: true,
			default: "1-3",
			enumValues: ASIDE_RATIOS.map((value) => ({
				value,
				label: ASIDE_RATIO_LABELS[value as AsideRatio],
			})),
		},
	],
} as const satisfies BlockConfigSchema;

export const BLOCK_CONFIG_SCHEMAS = {
	figure: FIGURE_CONFIG_SCHEMA,
	callout: CALLOUT_CONFIG_SCHEMA,
	activityBlock: ACTIVITY_CONFIG_SCHEMA,
	asideLayout: ASIDE_CONFIG_SCHEMA,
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
