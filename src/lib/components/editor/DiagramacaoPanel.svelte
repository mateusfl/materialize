<script lang="ts">
	import SquareIcon from "@lucide/svelte/icons/square";
	import Columns2Icon from "@lucide/svelte/icons/columns-2";
	import Columns3Icon from "@lucide/svelte/icons/columns-3";
	import ChevronUpIcon from "@lucide/svelte/icons/chevron-up";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import Bold from "@lucide/svelte/icons/bold";
	import { cn } from "$lib/utils";
	import { Toggle } from "$lib/components/ui/toggle";
	import * as Select from "$lib/components/ui/select";
	import {
		COLUMN_COUNTS,
		type ColumnCount,
		type MarginMm,
		type TypographyLevel,
		type TypographyScale,
		type TypographyEntry,
		type TypographyWeightOption,
		type BodyWeight,
		TYPOGRAPHY_UI,
	} from "$lib/editor/types";

	type MarginSide = keyof MarginMm;

	export type DiagramacaoValue = {
		columns: ColumnCount;
		marginMm: MarginMm;
		typography: TypographyScale;
	};

	type Props = {
		value: DiagramacaoValue;
		mode?: "global" | "page";
		/** Effective values from inheritance — used for placeholders in page mode */
		resolved?: DiagramacaoValue;
		/** Raw page overrides — null fields inherit in page mode */
		overrides?: {
			marginMm?: MarginMm | null;
			typography?: Partial<TypographyScale> | null;
		};
		onColumnsChange: (columns: ColumnCount) => void;
		onMarginMmChange: (marginMm: MarginMm) => void;
		onTypographyChange: (typography: TypographyScale) => void;
		showHeader?: boolean;
		headerTitle?: string;
		class?: string;
	};

	let {
		value,
		mode = "global",
		resolved,
		overrides,
		onColumnsChange,
		onMarginMmChange,
		onTypographyChange,
		showHeader = true,
		headerTitle = "Diagramação",
		class: className,
	}: Props = $props();

	const columnIcons = {
		1: SquareIcon,
		2: Columns2Icon,
		3: Columns3Icon,
	} as const;

	const marginSides: { key: MarginSide; label: string; class: string }[] = [
		{ key: "top", label: "Superior", class: "col-start-2 row-start-1" },
		{ key: "left", label: "Esquerda", class: "col-start-1 row-start-2 justify-self-end" },
		{ key: "right", label: "Direita", class: "col-start-3 row-start-2 justify-self-start" },
		{ key: "bottom", label: "Inferior", class: "col-start-2 row-start-3" },
	];

	const contentTypographyUi = TYPOGRAPHY_UI.filter((row) => row.section === "content");
	const chromeTypographyUi = TYPOGRAPHY_UI.filter((row) => row.section === "chrome");

	type TypographyUiRow = (typeof TYPOGRAPHY_UI)[number];

	/** Draft text while a number field is focused — commit on blur / Enter. */
	let marginDrafts = $state<Partial<Record<MarginSide, string>>>({});
	let typographyDrafts = $state<Partial<Record<TypographyLevel, string>>>({});
	let focusedMargin = $state<MarginSide | null>(null);
	let focusedTypography = $state<TypographyLevel | null>(null);

	function marginHasOverride(side: MarginSide): boolean {
		if (mode === "global") return true;
		return overrides?.marginMm != null && overrides.marginMm[side] !== undefined;
	}

	function marginPlaceholder(side: MarginSide): string {
		if (mode === "global") return "";
		return resolved ? String(resolved.marginMm[side]) : "—";
	}

	function marginCommittedDisplay(side: MarginSide): string {
		if (mode === "page" && !marginHasOverride(side)) return "";
		return String(value.marginMm[side]);
	}

	/** Effective mm for display/preview — never blank in the UI. */
	function marginEffectiveMm(side: MarginSide): number {
		if (mode === "global" || marginHasOverride(side)) return value.marginMm[side];
		return resolved?.marginMm[side] ?? value.marginMm[side];
	}

	function marginFieldValue(side: MarginSide): string {
		if (focusedMargin === side && marginDrafts[side] !== undefined) {
			return marginDrafts[side]!;
		}
		return String(marginEffectiveMm(side));
	}

	function marginPreviewInset(side: MarginSide): string {
		const page = side === "left" || side === "right" ? 210 : 297;
		return `${(marginEffectiveMm(side) / page) * 100}%`;
	}

	function adjustMargin(side: MarginSide, delta: number) {
		const base = marginHasOverride(side)
			? value.marginMm[side]
			: (resolved?.marginMm[side] ?? value.marginMm[side]);
		onMarginMmChange({
			...value.marginMm,
			[side]: Math.max(0, base + delta),
		});
	}

	function commitMargin(side: MarginSide, raw: string) {
		if (raw === "") {
			if (mode === "page" && overrides?.marginMm) {
				const next = { ...overrides.marginMm };
				delete next[side];
				const hasAny = Object.keys(next).length > 0;
				onMarginMmChange(
					hasAny
						? normalizePartialMargin(next, value.marginMm)
						: (resolved?.marginMm ?? value.marginMm),
				);
			}
			return;
		}
		const n = Number.parseInt(raw, 10);
		if (!Number.isFinite(n)) return;
		onMarginMmChange({
			...value.marginMm,
			[side]: Math.max(0, n),
		});
	}

	function onMarginFocus(side: MarginSide) {
		focusedMargin = side;
		marginDrafts = { ...marginDrafts, [side]: marginCommittedDisplay(side) };
	}

	function onMarginInput(side: MarginSide, raw: string) {
		marginDrafts = { ...marginDrafts, [side]: raw };
	}

	function onMarginBlur(side: MarginSide) {
		const raw = marginDrafts[side] ?? marginCommittedDisplay(side);
		commitMargin(side, raw);
		focusedMargin = null;
		const { [side]: _, ...rest } = marginDrafts;
		marginDrafts = rest;
	}

	function onMarginKeydown(side: MarginSide, e: KeyboardEvent) {
		if (e.key !== "Enter") return;
		e.preventDefault();
		(e.currentTarget as HTMLInputElement).blur();
	}

	function normalizePartialMargin(
		partial: Partial<MarginMm>,
		fallback: MarginMm,
	): MarginMm {
		return {
			top: partial.top ?? fallback.top,
			right: partial.right ?? fallback.right,
			bottom: partial.bottom ?? fallback.bottom,
			left: partial.left ?? fallback.left,
		};
	}

	function typographyHasOverride(level: TypographyLevel): boolean {
		if (mode === "global") return true;
		return overrides?.typography?.[level] != null;
	}

	function typographyCommittedDisplay(level: TypographyLevel): string {
		if (mode === "page" && !typographyHasOverride(level)) return "";
		return String(value.typography[level].sizePx);
	}

	function typographySizeDisplay(level: TypographyLevel): string {
		if (focusedTypography === level && typographyDrafts[level] !== undefined) {
			return typographyDrafts[level]!;
		}
		return typographyCommittedDisplay(level);
	}

	function typographySizePlaceholder(level: TypographyLevel): string {
		if (mode === "global") return "";
		return resolved ? String(resolved.typography[level].sizePx) : "—";
	}

	function commitTypographySize(level: TypographyLevel, raw: string) {
		if (raw === "") return;
		const n = Number.parseInt(raw, 10);
		if (!Number.isFinite(n) || n < 1) return;
		onTypographyChange({
			...value.typography,
			[level]: { ...value.typography[level], sizePx: n },
		});
	}

	function onTypographyFocus(level: TypographyLevel) {
		focusedTypography = level;
		typographyDrafts = {
			...typographyDrafts,
			[level]: typographyCommittedDisplay(level),
		};
	}

	function onTypographyInput(level: TypographyLevel, raw: string) {
		typographyDrafts = { ...typographyDrafts, [level]: raw };
	}

	function onTypographyBlur(level: TypographyLevel) {
		const raw = typographyDrafts[level] ?? typographyCommittedDisplay(level);
		commitTypographySize(level, raw);
		focusedTypography = null;
		const { [level]: _, ...rest } = typographyDrafts;
		typographyDrafts = rest;
	}

	function onTypographyKeydown(level: TypographyLevel, e: KeyboardEvent) {
		if (e.key !== "Enter") return;
		e.preventDefault();
		(e.currentTarget as HTMLInputElement).blur();
	}

	function setTypographyWeight(
		level: TypographyLevel,
		weight: TypographyEntry["weight"],
	) {
		onTypographyChange({
			...value.typography,
			[level]: { ...value.typography[level], weight },
		});
	}

	function typographyWeightLabel(
		weights: readonly TypographyWeightOption[],
		weight: string,
	): string {
		return weights.find((option) => option.value === weight)?.label ?? weight;
	}

	function columnLabel(count: ColumnCount): string {
		return count === 1 ? "1 coluna" : `${count} colunas`;
	}

	/** Visual ladder for Hx labels — mirrors hierarchy without mirroring page px. */
	function typographyLabelClass(level: TypographyLevel): string {
		switch (level) {
			case "h1":
				return "text-base font-bold leading-none tracking-tight";
			case "h2":
				return "text-sm font-bold leading-none tracking-tight";
			case "h3":
				return "text-xs font-bold leading-none";
			case "h4":
				return "text-[0.6875rem] font-semibold leading-none";
			case "body":
				return "text-xs font-medium text-muted-foreground";
			default:
				return "text-xs text-muted-foreground";
		}
	}
</script>

{#snippet typographyWeightControl(row: TypographyUiRow, entry: TypographyEntry)}
	{#if row.control === "bold-toggle"}
		<Toggle
			variant="outline"
			size="default"
			class="h-9 w-9 shrink-0 data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:text-primary"
			pressed={entry.weight === "bold"}
			aria-label="{row.label} negrito"
			onPressedChange={(next) => {
				setTypographyWeight(row.level, next ? "bold" : "regular");
			}}
		>
			<Bold class="size-3.5" />
		</Toggle>
	{:else if row.weights}
		<Select.Root
			type="single"
			value={entry.weight}
			onValueChange={(value) => {
				if (typeof value === "string") {
					setTypographyWeight(row.level, value as BodyWeight);
				}
			}}
		>
			<Select.Trigger
				class="h-9 w-full min-w-0 flex-1 text-xs"
				aria-label="{row.label} peso"
			>
				{typographyWeightLabel(row.weights, entry.weight)}
			</Select.Trigger>
			<Select.Content>
				{#each row.weights as option (option.value)}
					<Select.Item value={option.value} label={option.label}>
						{option.label}
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	{/if}
{/snippet}

<div class={cn("min-w-0 shrink-0", className)}>
	{#if showHeader}
		<div class="border-b border-border px-5 pt-4 pb-3">
			<h2 class="font-heading text-sm font-semibold tracking-tight">{headerTitle}</h2>
		</div>
	{/if}

	<!-- Colunas -->
	<section class="border-b border-border px-5 py-4">
		<h3 class="mb-3 text-xs font-semibold text-muted-foreground">Colunas</h3>
		<div class="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Número de colunas">
			{#each COLUMN_COUNTS as count (count)}
				{@const Icon = columnIcons[count]}
				<button
					type="button"
					role="radio"
					aria-checked={value.columns === count}
					aria-label={columnLabel(count)}
					class={cn(
						"flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-lg border-[1.5px] px-1.5 py-3 transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
						value.columns === count
							? "border-primary bg-primary/5"
							: "border-border bg-background hover:border-border/80",
					)}
					onclick={() => onColumnsChange(count)}
				>
					<div class="flex h-9 w-full items-center justify-center" aria-hidden="true">
						<Icon
							class={cn(
								"size-7",
								value.columns === count
									? "text-primary"
									: "text-muted-foreground/60",
							)}
							strokeWidth={1.75}
						/>
					</div>
					<span
						class={cn(
							"text-center text-xs leading-tight",
							value.columns === count
								? "font-medium text-primary"
								: "text-muted-foreground",
						)}
					>
						{columnLabel(count)}
					</span>
				</button>
			{/each}
		</div>
	</section>

	<!-- Margens: compass compacto — cabe na sidebar ~16rem sem abandonar a metáfora -->
	<section class="border-b border-border px-3 py-4">
		<h3 class="mb-2 text-xs font-semibold text-muted-foreground">Margens (mm)</h3>
		<div
			class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] grid-rows-[auto_auto_auto] items-center justify-items-center gap-x-1.5 gap-y-1.5"
		>
			{#each marginSides as side (side.key)}
				<div class={cn("flex w-full min-w-0 max-w-[4.25rem] flex-col items-center gap-0.5", side.class)}>
					<label
						for="margin-{mode}-{side.key}"
						class="max-w-full truncate text-xs text-muted-foreground"
					>
						{side.label}
					</label>
					<div
						class="flex h-9 w-full items-stretch overflow-hidden rounded-md border border-border bg-background"
					>
						<input
							id="margin-{mode}-{side.key}"
							type="number"
							min="0"
							max="99"
							class="min-w-0 flex-1 self-stretch border-none bg-transparent text-center text-sm font-semibold tabular-nums outline-none focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
							value={marginFieldValue(side.key)}
							placeholder={marginPlaceholder(side.key)}
							onfocus={() => onMarginFocus(side.key)}
							oninput={(e) =>
								onMarginInput(side.key, (e.currentTarget as HTMLInputElement).value)}
							onblur={() => onMarginBlur(side.key)}
							onkeydown={(e) => onMarginKeydown(side.key, e)}
						/>
						<div class="flex w-7 shrink-0 flex-col border-l border-border">
							<button
								type="button"
								class="flex min-h-0 flex-1 cursor-pointer items-center justify-center border-none bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
								aria-label="Aumentar {side.label.toLowerCase()}"
								onclick={() => adjustMargin(side.key, 1)}
							>
								<ChevronUpIcon class="size-3.5" />
							</button>
							<button
								type="button"
								class="flex min-h-0 flex-1 cursor-pointer items-center justify-center border-none bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
								aria-label="Diminuir {side.label.toLowerCase()}"
								onclick={() => adjustMargin(side.key, -1)}
							>
								<ChevronDownIcon class="size-3.5" />
							</button>
						</div>
					</div>
				</div>
			{/each}
			<div class="col-start-2 row-start-2" aria-hidden="true">
				<div
					class="relative aspect-[210/297] h-10 rounded-[1px] border border-border bg-background"
					title="Prévia das margens na página A4"
				>
					<div
						class="absolute rounded-[1px] border border-dashed border-muted-foreground/35 bg-muted/40"
						style:top={marginPreviewInset("top")}
						style:right={marginPreviewInset("right")}
						style:bottom={marginPreviewInset("bottom")}
						style:left={marginPreviewInset("left")}
					></div>
				</div>
			</div>
		</div>
	</section>


	<!-- Tipografia — rows driven by TYPOGRAPHY_UI (add levels there to extend) -->
	<section class="min-w-0 px-5 py-4">
		<p class="mb-3 text-[0.6875rem] font-semibold tracking-wider text-muted-foreground uppercase">
			Escala tipográfica
		</p>

		{#each contentTypographyUi as row, index (row.level)}
			{@const entry = value.typography[row.level]}
			{#if row.level === "body" && index > 0}
				<div class="my-3 h-px bg-border"></div>
			{/if}
			<div class="mb-2.5 flex min-w-0 items-center gap-2">
				<span
					class={cn(
						"shrink-0 tabular-nums",
						row.level === "body" ? "w-12" : "w-9",
						typographyLabelClass(row.level),
					)}
				>
					{row.label}
				</span>
				<div class="flex shrink-0 items-center gap-1">
					<input
						type="number"
						min="1"
						max="200"
						aria-label="{row.label} tamanho"
						class="w-9 rounded-md border border-border py-1 text-center text-sm font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
						value={typographySizeDisplay(row.level)}
						placeholder={typographySizePlaceholder(row.level)}
						onfocus={() => onTypographyFocus(row.level)}
						oninput={(e) =>
							onTypographyInput(row.level, (e.currentTarget as HTMLInputElement).value)}
						onblur={() => onTypographyBlur(row.level)}
						onkeydown={(e) => onTypographyKeydown(row.level, e)}
					/>
					<span class="text-xs text-muted-foreground">px</span>
				</div>
				<div
					class={cn(
						"flex min-w-0",
						row.control === "weight-select" ? "flex-1" : "shrink-0",
					)}
				>
					{@render typographyWeightControl(row, entry)}
				</div>
			</div>
		{/each}

		{#if chromeTypographyUi.length > 0}
			<div class="my-3 h-px bg-border"></div>
			<p class="mb-3 text-[0.6875rem] font-semibold tracking-wider text-muted-foreground uppercase">
				Cabeçalho e rodapé
			</p>
			{#each chromeTypographyUi as row (row.level)}
				{@const entry = value.typography[row.level]}
				<div class="mb-2.5 flex min-w-0 items-center gap-2">
					<span class="w-16 shrink-0 truncate text-xs text-muted-foreground">
						{row.label}
					</span>
					<div class="flex shrink-0 items-center gap-1">
						<input
							type="number"
							min="1"
							max="200"
							aria-label="{row.label} tamanho"
							class="w-9 rounded-md border border-border py-1 text-center text-sm font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
							value={typographySizeDisplay(row.level)}
							placeholder={typographySizePlaceholder(row.level)}
							onfocus={() => onTypographyFocus(row.level)}
							oninput={(e) =>
								onTypographyInput(
									row.level,
									(e.currentTarget as HTMLInputElement).value,
								)}
							onblur={() => onTypographyBlur(row.level)}
							onkeydown={(e) => onTypographyKeydown(row.level, e)}
						/>
						<span class="text-xs text-muted-foreground">px</span>
					</div>
					<div class="flex min-w-0 flex-1">
						{@render typographyWeightControl(row, entry)}
					</div>
				</div>
			{/each}
		{/if}
	</section>
</div>
