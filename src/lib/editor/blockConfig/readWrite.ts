import type {
	BlockConfigField,
	BlockConfigSchema,
	BlockConfigValue,
	BlockConfigValues,
} from "./types";
import { UI_ENABLED_GROUPS } from "./types";
import { getBlockConfigSchema } from "./schemas";

function coerceFieldValue(
	field: BlockConfigField,
	raw: unknown,
): BlockConfigValue {
	if (raw === undefined || raw === null) {
		if (field.control === "text" || field.control === "textarea") {
			return field.default === null ? "" : field.default;
		}
		return field.default;
	}

	switch (field.control) {
		case "enum": {
			const asString = String(raw);
			const allowed = field.enumValues?.map((o) => o.value) ?? [];
			if (allowed.includes(asString)) return asString;
			return field.default;
		}
		case "number": {
			const n = typeof raw === "number" ? raw : Number(raw);
			if (!Number.isFinite(n)) return field.default;
			return n;
		}
		case "boolean":
			return Boolean(raw);
		case "text":
		case "textarea":
			return String(raw);
		default:
			return field.default;
	}
}

/** Read TipTap attrs into typed form values (defaults + enum fallback). */
export function readBlockConfig(
	nodeType: string,
	attrs: Record<string, unknown> | null | undefined,
): BlockConfigValues {
	const schema = getBlockConfigSchema(nodeType);
	if (!schema) return {};

	const source = attrs ?? {};
	const values: BlockConfigValues = {};
	for (const field of schema.fields) {
		values[field.key] = coerceFieldValue(field, source[field.attr]);
	}
	return values;
}

/**
 * Map form values to TipTap attrs for the schema.
 * Callout `title`: empty string becomes `null` (matches node default).
 */
export function writeBlockConfig(
	nodeType: string,
	values: BlockConfigValues,
): Record<string, unknown> {
	const schema = getBlockConfigSchema(nodeType);
	if (!schema) return { ...values };

	const attrs: Record<string, unknown> = {};
	for (const field of schema.fields) {
		const value = values[field.key] ?? field.default;
		if (nodeType === "callout" && field.attr === "title") {
			const trimmed = String(value ?? "").trim();
			attrs[field.attr] = trimmed.length > 0 ? trimmed : null;
			continue;
		}
		attrs[field.attr] = value;
	}
	return attrs;
}

export function fieldsForUi(schema: BlockConfigSchema): BlockConfigField[] {
	return schema.fields.filter((field) =>
		(UI_ENABLED_GROUPS as readonly string[]).includes(field.group),
	);
}

export type BlockConfigValidation = {
	ok: boolean;
	errors: Record<string, string>;
};

export function validateBlockConfig(
	schema: BlockConfigSchema,
	values: BlockConfigValues,
): BlockConfigValidation {
	const errors: Record<string, string> = {};
	for (const field of fieldsForUi(schema)) {
		if (!field.required) continue;
		const value = values[field.key];
		const empty =
			value === null ||
			value === undefined ||
			(typeof value === "string" && value.trim().length === 0);
		if (empty) {
			errors[field.key] =
				field.key === "alt" ? "Alt é obrigatório" : `${field.label} é obrigatório`;
		}
	}
	return { ok: Object.keys(errors).length === 0, errors };
}
