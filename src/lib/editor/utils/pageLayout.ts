import type { Editor } from "@tiptap/core";
import {
	COLUMN_COUNTS,
	type ColumnCount,
	DEFAULT_PAGE_DEFAULTS,
	DEFAULT_PAGE_LAYOUT,
	DRAG_HANDLE_GUTTER_PX,
	MARGIN_PRESET_MM,
	MARGIN_PRESETS,
	type MarginMm,
	type MarginPreset,
	MM_TO_PX,
	marginMmFromPreset,
	type PageDefaults,
	type PageLayout,
	SPACING_PRESET_GAP_MM,
	SPACING_PRESETS,
	type SpacingPreset,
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

function readMm(value: unknown, fallback: number): number {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : fallback;
}

export function normalizePageDefaults(raw: unknown): PageDefaults {
	const source =
		raw && typeof raw === "object" ? (raw as Partial<PageDefaults>) : {};
	const layout = normalizePageLayout(source.layout);
	const fallbackMm = MARGIN_PRESET_MM[layout.marginPreset];
	const marginMm =
		source.marginMm && typeof source.marginMm === "object"
			? {
					top: readMm(source.marginMm.top, fallbackMm),
					right: readMm(source.marginMm.right, fallbackMm),
					bottom: readMm(source.marginMm.bottom, fallbackMm),
					left: readMm(source.marginMm.left, fallbackMm),
				}
			: marginMmFromPreset(layout.marginPreset);

	return {
		format: "A4",
		marginMm,
		layout,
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

export function layoutDerivedMarginMm(layout: PageLayout): MarginMm {
	return marginMmFromPreset(layout.marginPreset);
}

export function columnGapMm(layout: PageLayout): number {
	return SPACING_PRESET_GAP_MM[layout.spacingPreset];
}

export type ResolvedPageChrome = {
	layout: PageLayout;
	marginMm: MarginMm;
	columnGapMm: number;
	style: {
		"--page-margin-top": string;
		"--page-margin-right": string;
		"--page-margin-bottom": string;
		"--page-margin-left": string;
		"--page-column-count": string;
		"--page-column-gap": string;
	};
	bodyPaddingStyle: {
		"padding-top": string;
		"padding-right": string;
		"padding-bottom": string;
		"padding-left": string;
	};
};

export function resolvePageChrome(
	pageLayout: unknown,
	pageDefaults: unknown,
): ResolvedPageChrome {
	const defaults = normalizePageDefaults(pageDefaults);
	const layout = pageLayout ? normalizePageLayout(pageLayout) : defaults.layout;
	const marginMm = layoutDerivedMarginMm(layout);
	const gapMm = columnGapMm(layout);

	const top = mmToPx(marginMm.top);
	const right = mmToPx(marginMm.right);
	const bottom = mmToPx(marginMm.bottom);
	const left = mmToPx(marginMm.left) + DRAG_HANDLE_GUTTER_PX;

	return {
		layout,
		marginMm,
		columnGapMm: gapMm,
		style: {
			"--page-margin-top": `${top}px`,
			"--page-margin-right": `${right}px`,
			"--page-margin-bottom": `${bottom}px`,
			"--page-margin-left": `${left}px`,
			"--page-column-count": String(layout.columns),
			"--page-column-gap": `${mmToPx(gapMm)}px`,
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

export function getActivePageLayout(editor: Editor): PageLayout {
	const { $from } = editor.state.selection;
	const pageDepth = findPageDepth($from);
	const defaults = normalizePageDefaults(editor.state.doc.attrs.pageDefaults);

	if (pageDepth === -1) return defaults.layout;

	const page = $from.node(pageDepth);
	const pageLayout = page.attrs.layout;
	return pageLayout ? normalizePageLayout(pageLayout) : defaults.layout;
}

export function getDocumentLayout(editor: Editor): PageLayout {
	return normalizePageDefaults(editor.state.doc.attrs.pageDefaults).layout;
}

export function getScopedPageLayout(
	editor: Editor,
	scope: "page" | "global",
): PageLayout {
	return scope === "global"
		? getDocumentLayout(editor)
		: getActivePageLayout(editor);
}
