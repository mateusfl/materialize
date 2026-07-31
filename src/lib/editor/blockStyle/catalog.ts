import type {
	BgToken,
	BorderColorToken,
	BorderSide,
	BorderWidthToken,
	PaddingToken,
	RoundedToken,
} from "./types";

/** UI copy (PT-BR) ↔ token for rounded control. */
export const ROUNDED_OPTIONS: readonly {
	token: RoundedToken;
	label: string;
}[] = [
	{ token: "none", label: "Nenhum" },
	{ token: "md", label: "Médio" },
	{ token: "lg", label: "Grande" },
	{ token: "full", label: "Completo" },
] as const;

export const BORDER_MODE_OPTIONS: readonly {
	token: "all" | "sides";
	label: string;
}[] = [
	{ token: "all", label: "Todas as bordas" },
	{ token: "sides", label: "Por lado" },
] as const;

export const BORDER_WIDTH_OPTIONS: readonly BorderWidthToken[] = [
	"0",
	"1",
	"2",
	"4",
] as const;

export const PADDING_OPTIONS: readonly PaddingToken[] = [
	"0",
	"1",
	"2",
	"3",
	"4",
	"6",
	"8",
] as const;

export const SIDE_LABELS: Record<BorderSide, string> = {
	t: "Superior",
	r: "Direita",
	b: "Inferior",
	l: "Esquerda",
};

export const BG_SWATCHES: readonly {
	token: BgToken;
	label: string;
	/** Preview hex for swatch UI (not persisted). */
	preview: string | null;
}[] = [
	{ token: "none", label: "Nenhum", preview: null },
	{ token: "stone-50", label: "Pedra clara", preview: "#fafaf9" },
	{ token: "indigo-50", label: "Índigo claro", preview: "#eef2ff" },
	{ token: "green-50", label: "Verde claro", preview: "#f0fdf4" },
	{ token: "amber-50", label: "Âmbar claro", preview: "#fffbeb" },
	{ token: "rose-50", label: "Rosa claro", preview: "#fff1f2" },
] as const;

export const BORDER_COLOR_SWATCHES: readonly {
	token: BorderColorToken;
	label: string;
	preview: string;
}[] = [
	{ token: "stone-200", label: "Pedra", preview: "#e7e5e4" },
	{ token: "stone-400", label: "Pedra média", preview: "#a8a29e" },
	{ token: "indigo-500", label: "Índigo", preview: "#6366f1" },
	{ token: "green-600", label: "Verde", preview: "#16a34a" },
	{ token: "orange-500", label: "Laranja", preview: "#f97316" },
	{ token: "cyan-600", label: "Ciano", preview: "#0891b2" },
] as const;

export const BG_CLASS: Record<Exclude<BgToken, "none">, string> = {
	"stone-50": "bg-stone-50",
	"indigo-50": "bg-indigo-50",
	"green-50": "bg-green-50",
	"amber-50": "bg-amber-50",
	"rose-50": "bg-rose-50",
};

export const BORDER_WIDTH_ALL_CLASS: Record<
	Exclude<BorderWidthToken, "0">,
	string
> = {
	"1": "border",
	"2": "border-2",
	"4": "border-4",
};

export const BORDER_COLOR_ALL_CLASS: Record<BorderColorToken, string> = {
	"stone-200": "border-stone-200",
	"stone-400": "border-stone-400",
	"indigo-500": "border-indigo-500",
	"green-600": "border-green-600",
	"orange-500": "border-orange-500",
	"cyan-600": "border-cyan-600",
};

export const ROUNDED_CLASS: Record<RoundedToken, string> = {
	none: "rounded-none",
	md: "rounded-md",
	lg: "rounded-lg",
	full: "rounded-full",
};

export function sideBorderWidthClass(
	side: BorderSide,
	width: BorderWidthToken,
): string | null {
	if (width === "0") return null;
	if (width === "1") return `border-${side}`;
	return `border-${side}-${width}`;
}

export function sideBorderColorClass(
	side: BorderSide,
	color: BorderColorToken,
): string {
	return `border-${side}-${color}`;
}

export function paddingClass(
	side: BorderSide,
	value: PaddingToken,
): string | null {
	if (value === "0") return null;
	const map: Record<BorderSide, string> = {
		t: "pt",
		r: "pr",
		b: "pb",
		l: "pl",
	};
	return `${map[side]}-${value}`;
}

/**
 * Literal class references so Tailwind 4 scans and emits CSS for dynamic attrs.
 * Keep every catalog utility here as a complete string literal.
 */
export const BLOCK_STYLE_SAFELIST: readonly string[] = [
	// bg
	"bg-stone-50",
	"bg-indigo-50",
	"bg-green-50",
	"bg-amber-50",
	"bg-rose-50",
	// border width all
	"border",
	"border-2",
	"border-4",
	// border color all
	"border-stone-200",
	"border-stone-400",
	"border-indigo-500",
	"border-green-600",
	"border-orange-500",
	"border-cyan-600",
	// border width sides
	"border-t",
	"border-t-2",
	"border-t-4",
	"border-r",
	"border-r-2",
	"border-r-4",
	"border-b",
	"border-b-2",
	"border-b-4",
	"border-l",
	"border-l-2",
	"border-l-4",
	// border color sides
	"border-t-stone-200",
	"border-t-stone-400",
	"border-t-indigo-500",
	"border-t-green-600",
	"border-t-orange-500",
	"border-t-cyan-600",
	"border-r-stone-200",
	"border-r-stone-400",
	"border-r-indigo-500",
	"border-r-green-600",
	"border-r-orange-500",
	"border-r-cyan-600",
	"border-b-stone-200",
	"border-b-stone-400",
	"border-b-indigo-500",
	"border-b-green-600",
	"border-b-orange-500",
	"border-b-cyan-600",
	"border-l-stone-200",
	"border-l-stone-400",
	"border-l-indigo-500",
	"border-l-green-600",
	"border-l-orange-500",
	"border-l-cyan-600",
	// rounded
	"rounded-none",
	"rounded-md",
	"rounded-lg",
	"rounded-full",
	// padding
	"pt-1",
	"pt-2",
	"pt-3",
	"pt-4",
	"pt-6",
	"pt-8",
	"pr-1",
	"pr-2",
	"pr-3",
	"pr-4",
	"pr-6",
	"pr-8",
	"pb-1",
	"pb-2",
	"pb-3",
	"pb-4",
	"pb-6",
	"pb-8",
	"pl-1",
	"pl-2",
	"pl-3",
	"pl-4",
	"pl-6",
	"pl-8",
] as const;
