import type { Editor } from "@tiptap/core";
import {
	COLUMN_COUNTS,
	type ColumnCount,
	DEFAULT_PAGE_DEFAULTS,
	DEFAULT_PAGE_LAYOUT,
	DEFAULT_TYPOGRAPHY,
	DRAG_HANDLE_GUTTER_PX,
	type FooterConfig,
	type HeaderConfig,
	MARGIN_PRESET_MM,
	MARGIN_PRESETS,
	type MarginMm,
	type MarginPreset,
	MM_TO_PX,
	marginMmFromPreset,
	type PageAttrs,
	type PageDefaults,
	type PageLayout,
	SPACING_PRESET_GAP_MM,
	SPACING_PRESETS,
	type SpacingPreset,
	TYPOGRAPHY_LEVELS,
	type TypographyLevel,
	type TypographyScale,
	isHeadingTypographyLevel,
	HEADING_WEIGHTS,
	BODY_WEIGHTS,
	type HeadingWeight,
	type BodyWeight,
} from "../types";

export function mmToPx(mm: number): number {
	return mm * MM_TO_PX;
}

export function isColumnCount(value: unknown): value is ColumnCount {
	return (
		typeof value === "number" &&
		(COLUMN_COUNTS as readonly number[]).includes(value)
	);
}

export function isMarginPreset(value: unknown): value is MarginPreset {
	return (
		typeof value === "string" &&
		(MARGIN_PRESETS as readonly string[]).includes(value)
	);
}

export function isSpacingPreset(value: unknown): value is SpacingPreset {
	return (
		typeof value === "string" &&
		(SPACING_PRESETS as readonly string[]).includes(value)
	);
}

export function isHeadingWeight(value: unknown): value is HeadingWeight {
	return (
		typeof value === "string" &&
		(HEADING_WEIGHTS as readonly string[]).includes(value)
	);
}

export function isBodyWeight(value: unknown): value is BodyWeight {
	return (
		typeof value === "string" &&
		(BODY_WEIGHTS as readonly string[]).includes(value)
	);
}

function readMm(value: unknown, fallback: number): number {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : fallback;
}

function readTypographyEntry(
	raw: unknown,
	fallback: TypographyScale[TypographyLevel],
	level: TypographyLevel,
): TypographyScale[TypographyLevel] {
	const source =
		raw && typeof raw === "object"
			? (raw as Partial<TypographyScale[TypographyLevel]>)
			: {};
	const sizePx = readMm(source.sizePx, fallback.sizePx);
	const weight = isHeadingTypographyLevel(level)
		? isHeadingWeight(source.weight)
			? source.weight
			: fallback.weight
		: isBodyWeight(source.weight)
			? source.weight
			: fallback.weight;

	return { sizePx, weight } as TypographyScale[TypographyLevel];
}

export function normalizeTypography(raw: unknown): TypographyScale {
	const source =
		raw && typeof raw === "object" ? (raw as Partial<TypographyScale>) : {};

	return {
		h1: readTypographyEntry(source.h1, DEFAULT_TYPOGRAPHY.h1, "h1") as TypographyScale["h1"],
		h2: readTypographyEntry(source.h2, DEFAULT_TYPOGRAPHY.h2, "h2") as TypographyScale["h2"],
		h3: readTypographyEntry(source.h3, DEFAULT_TYPOGRAPHY.h3, "h3") as TypographyScale["h3"],
		h4: readTypographyEntry(source.h4, DEFAULT_TYPOGRAPHY.h4, "h4") as TypographyScale["h4"],
		body: readTypographyEntry(
			source.body,
			DEFAULT_TYPOGRAPHY.body,
			"body",
		) as TypographyScale["body"],
		header: readTypographyEntry(
			source.header,
			DEFAULT_TYPOGRAPHY.header,
			"header",
		) as TypographyScale["header"],
		footer: readTypographyEntry(
			source.footer,
			DEFAULT_TYPOGRAPHY.footer,
			"footer",
		) as TypographyScale["footer"],
	};
}

export function normalizeMarginMm(
	raw: unknown,
	fallback: MarginMm,
): MarginMm {
	if (!raw || typeof raw !== "object") return { ...fallback };

	const source = raw as Partial<MarginMm>;
	return {
		top: readMm(source.top, fallback.top),
		right: readMm(source.right, fallback.right),
		bottom: readMm(source.bottom, fallback.bottom),
		left: readMm(source.left, fallback.left),
	};
}

export function normalizePageLayout(raw: unknown): PageLayout {
	const source =
		raw && typeof raw === "object" ? (raw as Partial<PageLayout>) : {};

	return {
		columns: isColumnCount(source.columns)
			? source.columns
			: DEFAULT_PAGE_LAYOUT.columns,
		marginPreset: isMarginPreset(source.marginPreset)
			? source.marginPreset
			: DEFAULT_PAGE_LAYOUT.marginPreset,
		spacingPreset: isSpacingPreset(source.spacingPreset)
			? source.spacingPreset
			: DEFAULT_PAGE_LAYOUT.spacingPreset,
	};
}

export function normalizePageDefaults(raw: unknown): PageDefaults {
	const source =
		raw && typeof raw === "object" ? (raw as Partial<PageDefaults>) : {};
	const layout = normalizePageLayout(source.layout);
	const presetMm = marginMmFromPreset(layout.marginPreset);
	const marginMm = normalizeMarginMm(source.marginMm, presetMm);

	return {
		format: "A4",
		marginMm,
		layout,
		typography: normalizeTypography(source.typography),
		header: {
			...DEFAULT_PAGE_DEFAULTS.header,
			...(source.header ?? {}),
		},
		footer: {
			...DEFAULT_PAGE_DEFAULTS.footer,
			...(source.footer ?? {}),
		},
	};
}

export function mergePageLayout(
	current: PageLayout,
	partial: Partial<PageLayout>,
): PageLayout {
	return normalizePageLayout({ ...current, ...partial });
}

export function mergeTypography(
	current: TypographyScale,
	partial: Partial<TypographyScale>,
): TypographyScale {
	return normalizeTypography({ ...current, ...partial });
}

export function layoutDerivedMarginMm(layout: PageLayout): MarginMm {
	return marginMmFromPreset(layout.marginPreset);
}

export function columnGapMm(layout: PageLayout): number {
	return SPACING_PRESET_GAP_MM[layout.spacingPreset];
}

export type ResolvedPageSettings = {
	layout: PageLayout;
	marginMm: MarginMm;
	typography: TypographyScale;
	header: HeaderConfig;
	footer: FooterConfig;
};

function mergeChromeTextFields<T extends Record<string, unknown>>(
	defaults: T,
	override: Partial<T> | undefined,
	textKeys: (keyof T)[],
): T {
	if (!override) return { ...defaults };
	const result = { ...defaults };
	for (const key of textKeys) {
		const val = override[key];
		if (typeof val === "string" && val !== "") {
			result[key] = val as T[keyof T];
		}
	}
	return result;
}

function mergeHeaderConfig(
	defaults: HeaderConfig,
	override: Partial<HeaderConfig> | undefined,
): HeaderConfig {
	const merged = mergeChromeTextFields(defaults, override, [
		"left",
		"center",
		"right",
	]);
	if (override?.showPageNumber !== undefined) {
		merged.showPageNumber = override.showPageNumber;
	}
	return merged;
}

function mergeFooterConfig(
	defaults: FooterConfig,
	override: Partial<FooterConfig> | undefined,
): FooterConfig {
	return mergeChromeTextFields(defaults, override, ["left", "center", "right"]);
}

export function resolvePageSettings(
	pageAttrs: PageAttrs | unknown,
	pageDefaults: unknown,
): ResolvedPageSettings {
	const defaults = normalizePageDefaults(pageDefaults);
	const attrs =
		pageAttrs && typeof pageAttrs === "object" ? (pageAttrs as PageAttrs) : {};

	const layout = attrs.layout
		? normalizePageLayout(attrs.layout)
		: defaults.layout;

	const marginMm = attrs.marginMm
		? normalizeMarginMm(attrs.marginMm, defaults.marginMm)
		: defaults.marginMm;

	const typography = attrs.typography
		? mergeTypography(defaults.typography, attrs.typography)
		: defaults.typography;

	const header = mergeHeaderConfig(defaults.header, attrs.header);
	const footer = mergeFooterConfig(defaults.footer, attrs.footer);

	return { layout, marginMm, typography, header, footer };
}

function typographyWeightToCss(weight: HeadingWeight | BodyWeight): string {
	switch (weight) {
		case "bold":
			return "700";
		case "semibold":
			return "600";
		case "medium":
			return "500";
		default:
			return "400";
	}
}

export type ResolvedPageChrome = {
	layout: PageLayout;
	marginMm: MarginMm;
	typography: TypographyScale;
	columnGapMm: number;
	style: Record<string, string>;
	bodyPaddingStyle: {
		"padding-top": string;
		"padding-right": string;
		"padding-bottom": string;
		"padding-left": string;
	};
};

function typographyCssVars(typography: TypographyScale): Record<string, string> {
	const vars: Record<string, string> = {};
	for (const level of TYPOGRAPHY_LEVELS) {
		vars[`--page-type-${level}-size`] = `${typography[level].sizePx}px`;
		vars[`--page-type-${level}-weight`] = typographyWeightToCss(
			typography[level].weight,
		);
	}
	return vars;
}

export function resolvePageChrome(
	pageAttrs: PageAttrs | unknown,
	pageDefaults: unknown,
): ResolvedPageChrome {
	const settings = resolvePageSettings(pageAttrs, pageDefaults);
	const { layout, marginMm, typography } = settings;
	const gapMm = columnGapMm(layout);

	const top = mmToPx(marginMm.top);
	const right = mmToPx(marginMm.right);
	const bottom = mmToPx(marginMm.bottom);
	const left = mmToPx(marginMm.left) + DRAG_HANDLE_GUTTER_PX;

	// Font sizes stay at print px; PAGE_PREVIEW_SCALE is applied via CSS transform on the page shell.
	return {
		layout,
		marginMm,
		typography,
		columnGapMm: gapMm,
		style: {
			"--page-margin-top": `${top}px`,
			"--page-margin-right": `${right}px`,
			"--page-margin-bottom": `${bottom}px`,
			"--page-margin-left": `${left}px`,
			"--page-column-count": String(layout.columns),
			"--page-column-gap": `${mmToPx(gapMm)}px`,
			...typographyCssVars(typography),
		},
		bodyPaddingStyle: {
			"padding-top": `${top}px`,
			"padding-right": `${right}px`,
			"padding-bottom": `${bottom}px`,
			"padding-left": `${left}px`,
		},
	};
}

export function findPageDepth($from: {
	depth: number;
	node: (depth: number) => { type: { name: string } };
}): number {
	for (let d = $from.depth; d >= 0; d--) {
		if ($from.node(d).type.name === "page") return d;
	}
	return -1;
}

export function getPageAtPos(doc: Editor["state"]["doc"], pos: number) {
	let offset = 0;
	for (let i = 0; i < doc.childCount; i++) {
		const child = doc.child(i);
		if (child.type.name === "page") {
			if (offset === pos) {
				return { page: child, pagePos: pos, pageIndex: i };
			}
		}
		offset += child.nodeSize;
	}
	return null;
}

export function getActivePageLayout(editor: Editor): PageLayout {
	const { $from } = editor.state.selection;
	const pageDepth = findPageDepth($from);
	const defaults = normalizePageDefaults(editor.state.doc.attrs.pageDefaults);

	if (pageDepth === -1) return defaults.layout;

	const page = $from.node(pageDepth);
	const pageLayout = page.attrs.layout;
	return pageLayout ? normalizePageLayout(pageLayout) : defaults.layout;
}

export function getDocumentPageDefaults(editor: Editor): PageDefaults {
	return normalizePageDefaults(editor.state.doc.attrs.pageDefaults);
}

export function getDocumentLayout(editor: Editor): PageLayout {
	return getDocumentPageDefaults(editor).layout;
}

export function getScopedPageLayout(
	editor: Editor,
	scope: "page" | "global",
): PageLayout {
	return scope === "global"
		? getDocumentLayout(editor)
		: getActivePageLayout(editor);
}
