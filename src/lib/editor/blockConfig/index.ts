/**
 * Block configuration schema module.
 *
 * How to extend:
 * 1. Add/adjust fields in `schemas.ts` (attr names stay TipTap-compatible).
 * 2. Group `style` is edited via `BlockStyleSection` (not BlockConfigForm).
 *    Groups `typography` | `spacing` are reserved — flip `UI_ENABLED_GROUPS`
 *    when those controls ship.
 * 3. Escape hatch: pass a custom `form` snippet on `BlockConfigChrome`
 *    alone or together with `schema` (both render in the same Dialog).
 */

export type {
	BlockConfigControl,
	BlockConfigEnumOption,
	BlockConfigField,
	BlockConfigGroupId,
	BlockConfigSchema,
	BlockConfigValue,
	BlockConfigValues,
} from "./types";
export {
	BLOCK_CONFIG_CONTROLS,
	BLOCK_CONFIG_GROUPS,
	UI_ENABLED_GROUPS,
} from "./types";
export {
	ACTIVITY_CONFIG_SCHEMA,
	ASIDE_CONFIG_SCHEMA,
	BLOCK_CONFIG_SCHEMAS,
	CALLOUT_CONFIG_SCHEMA,
	FIGURE_CONFIG_SCHEMA,
	getBlockConfigSchema,
	type BlockConfigNodeType,
} from "./schemas";
export {
	fieldsForUi,
	readBlockConfig,
	validateBlockConfig,
	writeBlockConfig,
	type BlockConfigValidation,
} from "./readWrite";
