export const CALLOUT_VARIANTS = [
	'objetivo',
	'conceituacao',
	'glossario',
	'atencao',
	'dica',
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

export type PageDefaults = {
	format: 'A4';
	marginMm: { top: number; right: number; bottom: number; left: number };
	header: HeaderConfig;
	footer: FooterConfig;
};

export type ActivityItem = {
	id: string;
	type: 'open';
	label: string;
	lines: number;
};

export const DEFAULT_PAGE_DEFAULTS: PageDefaults = {
	format: 'A4',
	marginMm: { top: 20, right: 20, bottom: 20, left: 20 },
	header: {
		left: 'Matemática · 6º ano',
		center: '',
		right: '{page}',
		showPageNumber: true,
	},
	footer: { center: 'Material do aluno' },
};

export const CALLOUT_LABELS: Record<CalloutVariant, string> = {
	objetivo: 'Objetivos',
	conceituacao: 'Conceituação',
	glossario: 'Glossário',
	atencao: 'Atenção',
	dica: 'Dica',
};

export const CALLOUT_VARIANT_CLASSES: Record<CalloutVariant, string> = {
	objetivo: 'border-blue-500 bg-blue-50 text-slate-800',
	conceituacao: 'border-green-500 bg-green-50 text-green-950',
	glossario: 'border-purple-500 bg-purple-50 text-purple-950',
	atencao: 'border-orange-500 bg-orange-50 text-orange-950',
	dica: 'border-cyan-500 bg-cyan-50 text-cyan-950',
};

export function isCalloutVariant(value: unknown): value is CalloutVariant {
	return (
		typeof value === 'string' &&
		(CALLOUT_VARIANTS as readonly string[]).includes(value)
	);
}

export function emptyHeader(): HeaderConfig {
	return {
		left: '',
		center: '',
		right: '',
		showPageNumber: true,
	};
}

export function emptyFooter(): FooterConfig {
	return {
		left: '',
		center: '',
		right: '',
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
	const left = formatChromeText(config.left ?? '', pageNumber);
	const center = formatChromeText(config.center ?? '', pageNumber);
	let right = formatChromeText(config.right ?? '', pageNumber);

	const showPageNumber =
		options?.showPageNumber ??
		('showPageNumber' in config ? Boolean(config.showPageNumber) : false);

	if (showPageNumber && !right.includes(String(pageNumber))) {
		right = right ? `${right} · ${pageNumber}` : String(pageNumber);
	}

	return { left, center, right };
}

/** Tailwind classes used by the drag-handle DOM (kept for scanner coverage). */
export const DRAG_HANDLE_CLASSES = [
	'drag-handle',
	'drag-handle__grip',
	'drag-handle__menu',
	'relative',
	'flex',
	'flex-col',
	'items-stretch',
	'gap-0.5',
	'select-none',
	'cursor-grab',
	'active:cursor-grabbing',
	'h-7',
	'w-6',
	'items-center',
	'justify-center',
	'rounded-md',
	'text-stone-400',
	'hover:bg-stone-200/80',
	'hover:text-stone-700',
	'absolute',
	'top-8',
	'left-0',
	'z-50',
	'hidden',
	'min-w-[10rem]',
	'rounded-lg',
	'border',
	'border-stone-200',
	'bg-white',
	'p-1',
	'shadow-lg',
	'ring-1',
	'ring-black/5',
	'text-red-600',
	'hover:bg-red-50',
].join(' ');
