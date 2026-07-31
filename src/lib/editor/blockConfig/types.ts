/**
 * Block configuration schema — metadata + UI for TipTap node attrs.
 *
 * Extending:
 * - Add a field to a schema in `schemas.ts` (key/attr/group/control/label/default).
 * - Group `style` is edited via `BlockStyleSection` (dedicated UI), not `BlockConfigForm`.
 *   Keep `UI_ENABLED_GROUPS` on `content` so style does not render as a text field.
 * - Groups `typography` | `spacing` are reserved; enable in UI via
 *   `UI_ENABLED_GROUPS` when those editors ship.
 * - Escape hatch: pass a custom `form` snippet on `BlockConfigChrome` alone
 *   or together with `schema` (same draft/Salvar/Cancelar chrome).
 */

export const BLOCK_CONFIG_GROUPS = [
	"content",
	"style",
	"typography",
	"spacing",
] as const;

export type BlockConfigGroupId = (typeof BLOCK_CONFIG_GROUPS)[number];

/**
 * Groups rendered by the generic BlockConfigForm.
 * Style uses BlockStyleSection instead (see supportsBlockStyle).
 */
export const UI_ENABLED_GROUPS: readonly BlockConfigGroupId[] = ["content"];

export const BLOCK_CONFIG_CONTROLS = [
	"text",
	"textarea",
	"enum",
	"number",
	"boolean",
] as const;

export type BlockConfigControl = (typeof BLOCK_CONFIG_CONTROLS)[number];

export type BlockConfigValue = string | number | boolean | null;

export type BlockConfigEnumOption = {
	value: string;
	label: string;
};

export type BlockConfigField = {
	/** Stable field id (usually matches TipTap attr). */
	key: string;
	/** TipTap `node.attrs` key written on save. */
	attr: string;
	group: BlockConfigGroupId;
	control: BlockConfigControl;
	/** Author-facing label (PT-BR). */
	label: string;
	required?: boolean;
	default: BlockConfigValue;
	enumValues?: readonly BlockConfigEnumOption[];
	placeholder?: string;
};

export type BlockConfigSchema = {
	nodeType: string;
	title: string;
	description?: string;
	fields: readonly BlockConfigField[];
};

export type BlockConfigValues = Record<string, BlockConfigValue>;
