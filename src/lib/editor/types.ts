export const CALLOUT_VARIANTS = [
	"objetivo",
	"conceituacao",
	"glossario",
	"atencao",
	"dica",
] as const;

export type CalloutVariant = (typeof CALLOUT_VARIANTS)[number];

export type HeaderConfig = {
	left?: string;
	center?: string;
	right?: string;
	showPageNumber?: boolean;
};

export type FooterConfig = {
	left?: string;
	center?: string;
	right?: string;
};

export const COLUMN_COUNTS = [1, 2, 3] as const;
export type ColumnCount = (typeof COLUMN_COUNTS)[number];

export const MARGIN_PRESETS = ["compact", "normal", "comfortable"] as const;
export type MarginPreset = (typeof MARGIN_PRESETS)[number];

export const SPACING_PRESETS = ["tight", "normal", "relaxed"] as const;
export type SpacingPreset = (typeof SPACING_PRESETS)[number];

/** Lateral column side inside an `asideLayout` section. */
export const ASIDE_SIDES = ["left", "right"] as const;
export type AsideSide = (typeof ASIDE_SIDES)[number];

/** Width ratio aside:main (CSS fr tracks). */
export const ASIDE_RATIOS = ["1-2", "1-3"] as const;
export type AsideRatio = (typeof ASIDE_RATIOS)[number];

export const ASIDE_SIDE_LABELS: Record<AsideSide, string> = {
	left: "Esquerda",
	right: "Direita",
};

export const ASIDE_RATIO_LABELS: Record<AsideRatio, string> = {
	"1-2": "1 : 2",
	"1-3": "1 : 3",
};

export type PageLayout = {
	columns: ColumnCount;
	marginPreset: MarginPreset;
	spacingPreset: SpacingPreset;
};

export const HEADING_WEIGHTS = ["semibold", "bold"] as const;
export type HeadingWeight = (typeof HEADING_WEIGHTS)[number];

export const BODY_WEIGHTS = ["regular", "medium"] as const;
export type BodyWeight = (typeof BODY_WEIGHTS)[number];

export type TypographyEntry = {
	sizePx: number;
	weight: HeadingWeight | BodyWeight;
};

export type TypographyScale = {
	h1: TypographyEntry & { weight: HeadingWeight };
	h2: TypographyEntry & { weight: HeadingWeight };
	h3: TypographyEntry & { weight: HeadingWeight };
	h4: TypographyEntry & { weight: HeadingWeight };
	body: TypographyEntry & { weight: BodyWeight };
	header: TypographyEntry & { weight: BodyWeight };
	footer: TypographyEntry & { weight: BodyWeight };
};

export const TYPOGRAPHY_LEVELS = [
	"h1",
	"h2",
	"h3",
	"h4",
	"body",
	"header",
	"footer",
] as const;
export type TypographyLevel = (typeof TYPOGRAPHY_LEVELS)[number];

export const HEADING_TYPOGRAPHY_LEVELS = ["h1", "h2", "h3", "h4"] as const;
export type HeadingTypographyLevel = (typeof HEADING_TYPOGRAPHY_LEVELS)[number];

export function isHeadingTypographyLevel(
	level: TypographyLevel,
): level is HeadingTypographyLevel {
	return (HEADING_TYPOGRAPHY_LEVELS as readonly string[]).includes(level);
}

export type TypographyWeightOption = {
	value: HeadingWeight | BodyWeight;
	label: string;
};

/** UI metadata for rendering the typography scale — add a level here to extend the panel. */
export const TYPOGRAPHY_UI: {
	level: TypographyLevel;
	label: string;
	weights: readonly TypographyWeightOption[];
	section: "content" | "chrome";
}[] = [
	{
		level: "h1",
		label: "H1",
		section: "content",
		weights: [
			{ value: "semibold", label: "Semibold" },
			{ value: "bold", label: "Bold" },
		],
	},
	{
		level: "h2",
		label: "H2",
		section: "content",
		weights: [
			{ value: "semibold", label: "Semibold" },
			{ value: "bold", label: "Bold" },
		],
	},
	{
		level: "h3",
		label: "H3",
		section: "content",
		weights: [
			{ value: "semibold", label: "Semibold" },
			{ value: "bold", label: "Bold" },
		],
	},
	{
		level: "h4",
		label: "H4",
		section: "content",
		weights: [
			{ value: "semibold", label: "Semibold" },
			{ value: "bold", label: "Bold" },
		],
	},
	{
		level: "body",
		label: "Body",
		section: "content",
		weights: [
			{ value: "regular", label: "Regular" },
			{ value: "medium", label: "Médio" },
		],
	},
	{
		level: "header",
		label: "Cabeçalho",
		section: "chrome",
		weights: [
			{ value: "regular", label: "Regular" },
			{ value: "medium", label: "Médio" },
		],
	},
	{
		level: "footer",
		label: "Rodapé",
		section: "chrome",
		weights: [
			{ value: "regular", label: "Regular" },
			{ value: "medium", label: "Médio" },
		],
	},
];

export const DEFAULT_TYPOGRAPHY: TypographyScale = {
	h1: { sizePx: 26, weight: "bold" },
	h2: { sizePx: 22, weight: "semibold" },
	h3: { sizePx: 17, weight: "semibold" },
	h4: { sizePx: 15, weight: "semibold" },
	body: { sizePx: 14, weight: "regular" },
	header: { sizePx: 13, weight: "regular" },
	footer: { sizePx: 12, weight: "regular" },
};

export type PageAttrs = {
	layout?: PageLayout | null;
	marginMm?: MarginMm | null;
	typography?: Partial<TypographyScale> | null;
	header?: HeaderConfig;
	footer?: FooterConfig;
};

export const LAYOUT_APPLY_SCOPES = ["page", "global"] as const;
export type LayoutApplyScope = (typeof LAYOUT_APPLY_SCOPES)[number];

export const LAYOUT_APPLY_SCOPE_LABELS: Record<LayoutApplyScope, string> = {
	page: "Por página",
	global: "Global",
};

export type MarginMm = {
	top: number;
	right: number;
	bottom: number;
	left: number;
};

export type PageDefaults = {
	format: "A4";
	marginMm: MarginMm;
	layout: PageLayout;
	typography: TypographyScale;
	header: HeaderConfig;
	footer: FooterConfig;
};

/** Full CSS-A4 reference size (96dpi-ish: 210mm ≈ 794px). */
export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;
export const A4_WIDTH_MM = 210;
export const MM_TO_PX = A4_WIDTH_PX / A4_WIDTH_MM;

/**
 * Preview zoom in the editor canvas. Below 1 so more of the page fits on screen
 * while keeping A4 proportions (and scaling type with the page).
 */
export const PAGE_PREVIEW_SCALE = 0.85;
export const A4_PREVIEW_WIDTH_PX = Math.round(A4_WIDTH_PX * PAGE_PREVIEW_SCALE);
export const A4_PREVIEW_HEIGHT_PX = Math.round(
	A4_HEIGHT_PX * PAGE_PREVIEW_SCALE,
);

/** Extra left gutter so the drag handle sits inside the margin area. */
export const DRAG_HANDLE_GUTTER_PX = 24;

/** Space reserved beside the page for Settings/Trash action rail. */
export const PAGE_ACTIONS_RAIL_PX = 44;

export const MARGIN_PRESET_MM: Record<MarginPreset, number> = {
	compact: 12,
	normal: 20,
	comfortable: 25,
};

export const SPACING_PRESET_GAP_MM: Record<SpacingPreset, number> = {
	tight: 8,
	normal: 12,
	relaxed: 16,
};

export const DEFAULT_PAGE_LAYOUT: PageLayout = {
	columns: 1,
	marginPreset: "compact",
	spacingPreset: "tight",
};

export const MARGIN_PRESET_LABELS: Record<MarginPreset, string> = {
	compact: "Compacta",
	normal: "Normal",
	comfortable: "Folgada",
};

export const SPACING_PRESET_LABELS: Record<SpacingPreset, string> = {
	tight: "Justo",
	normal: "Normal",
	relaxed: "Amplo",
};

export type ActivityItem = {
	id: string;
	type: "open";
	label: string;
	lines: number;
};

export function marginMmFromPreset(preset: MarginPreset): MarginMm {
	const mm = MARGIN_PRESET_MM[preset];
	return { top: mm, right: mm, bottom: mm, left: mm };
}

export const DEFAULT_MARGIN_MM: MarginMm = {
	top: 5,
	right: 5,
	bottom: 10,
	left: 5,
};

export const DEFAULT_PAGE_DEFAULTS: PageDefaults = {
	format: "A4",
	marginMm: { ...DEFAULT_MARGIN_MM },
	layout: { ...DEFAULT_PAGE_LAYOUT },
	typography: {
		h1: { ...DEFAULT_TYPOGRAPHY.h1 },
		h2: { ...DEFAULT_TYPOGRAPHY.h2 },
		h3: { ...DEFAULT_TYPOGRAPHY.h3 },
		h4: { ...DEFAULT_TYPOGRAPHY.h4 },
		body: { ...DEFAULT_TYPOGRAPHY.body },
		header: { ...DEFAULT_TYPOGRAPHY.header },
		footer: { ...DEFAULT_TYPOGRAPHY.footer },
	},
	header: {
		left: "Matemática · 6º ano",
		center: "",
		right: "{page}",
		showPageNumber: true,
	},
	footer: { center: "Material do aluno" },
};

export const CALLOUT_LABELS: Record<CalloutVariant, string> = {
	objetivo: "Objetivos",
	conceituacao: "Conceituação",
	glossario: "Glossário",
	atencao: "Atenção",
	dica: "Dica",
};

export const CALLOUT_VARIANT_CLASSES: Record<CalloutVariant, string> = {
	objetivo: "border-blue-500 bg-blue-50 text-slate-800",
	conceituacao: "border-green-500 bg-green-50 text-green-950",
	glossario: "border-purple-500 bg-purple-50 text-purple-950",
	atencao: "border-orange-500 bg-orange-50 text-orange-950",
	dica: "border-cyan-500 bg-cyan-50 text-cyan-950",
};

export function isCalloutVariant(value: unknown): value is CalloutVariant {
	return (
		typeof value === "string" &&
		(CALLOUT_VARIANTS as readonly string[]).includes(value)
	);
}

export function isAsideSide(value: unknown): value is AsideSide {
	return (
		typeof value === "string" &&
		(ASIDE_SIDES as readonly string[]).includes(value)
	);
}

export function isAsideRatio(value: unknown): value is AsideRatio {
	return (
		typeof value === "string" &&
		(ASIDE_RATIOS as readonly string[]).includes(value)
	);
}

export function emptyHeader(): HeaderConfig {
	return {
		left: "",
		center: "",
		right: "",
		showPageNumber: true,
	};
}

export function emptyFooter(): FooterConfig {
	return {
		left: "",
		center: "",
		right: "",
	};
}

export function formatChromeText(text: string, pageNumber: number): string {
	return text.replace(/\{page\}/g, String(pageNumber));
}

export function resolveChromeParts(
	config: HeaderConfig | FooterConfig,
	pageNumber: number,
	options?: { showPageNumber?: boolean },
): { left: string; center: string; right: string } {
	const left = formatChromeText(config.left ?? "", pageNumber);
	const center = formatChromeText(config.center ?? "", pageNumber);
	let right = formatChromeText(config.right ?? "", pageNumber);

	const showPageNumber =
		options?.showPageNumber ??
		("showPageNumber" in config ? Boolean(config.showPageNumber) : false);

	if (showPageNumber && !right.includes(String(pageNumber))) {
		right = right ? `${right} · ${pageNumber}` : String(pageNumber);
	}

	return { left, center, right };
}

/** Tailwind classes used by the drag-handle DOM (kept for scanner coverage). */
export const DRAG_HANDLE_CLASSES = [
	"drag-handle",
	"drag-handle__grip",
	"drag-handle__menu",
	"relative",
	"flex",
	"flex-col",
	"items-stretch",
	"gap-0.5",
	"select-none",
	"cursor-grab",
	"active:cursor-grabbing",
	"h-7",
	"w-6",
	"items-center",
	"justify-center",
	"rounded-md",
	"text-stone-400",
	"hover:bg-stone-200/80",
	"hover:text-stone-700",
	"absolute",
	"top-8",
	"left-0",
	"z-50",
	"hidden",
	"min-w-[10rem]",
	"w-56",
	"max-h-[min(24rem,70vh)]",
	"overflow-y-auto",
	"rounded-lg",
	"border",
	"border-stone-200",
	"bg-white",
	"p-1",
	"shadow-lg",
	"ring-1",
	"ring-black/5",
	"text-red-600",
	"hover:bg-red-50",
].join(" ");
