<script lang="ts">
	import SquareIcon from "@lucide/svelte/icons/square";
	import Columns2Icon from "@lucide/svelte/icons/columns-2";
	import Columns3Icon from "@lucide/svelte/icons/columns-3";
	import { cn } from "$lib/utils";
	import {
		COLUMN_COUNTS,
		type ColumnCount,
		type MarginMm,
		type TypographyLevel,
		type TypographyScale,
		type BodyWeight,
		type HeadingWeight,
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

	/** Draft text while a number field is focused — commit on blur / Enter. */
	let marginDrafts = $state<Partial<Record<MarginSide, string>>>({});
	let typographyDrafts = $state<Partial<Record<TypographyLevel, string>>>({});
	let focusedMargin = $state<MarginSide | null>(null);
	let focusedTypography = $state<TypographyLevel | null>(null);

	function marginHasOverride(side: MarginSide): boolean {
		if (mode === "global") return true;
		return overrides?.marginMm != null && overrides.marginMm[side] !== undefined;
	}

	function marginCommittedDisplay(side: MarginSide): string {
		if (mode === "page" && !marginHasOverride(side)) return "";
		return String(value.marginMm[side]);
	}

	function marginDisplayValue(side: MarginSide): string {
		if (focusedMargin === side && marginDrafts[side] !== undefined) {
			return marginDrafts[side]!;
		}
		return marginCommittedDisplay(side);
	}

	function marginPlaceholder(side: MarginSide): string {
		if (mode === "global") return "";
		return resolved ? String(resolved.marginMm[side]) : "—";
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
		weight: HeadingWeight | BodyWeight,
	) {
		onTypographyChange({
			...value.typography,
			[level]: { ...value.typography[level], weight },
		});
	}

	function columnLabel(count: ColumnCount): string {
		return count === 1 ? "1 coluna" : `${count} colunas`;
	}
</script>

<div class={cn("min-w-0 shrink-0", className)}>
	{#if showHeader}
		<div class="border-b border-border px-5 pt-4 pb-3">
			<h2 class="text-[15px] font-semibold">{headerTitle}</h2>
		</div>
	{/if}

	<!-- Colunas -->
	<section class="border-b border-border px-5 py-4">
		<p class="mb-3 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
			Colunas
		</p>
		<div class="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Número de colunas">
			{#each COLUMN_COUNTS as count (count)}
				{@const Icon = columnIcons[count]}
				<button
					type="button"
					role="radio"
					aria-checked={value.columns === count}
					aria-label={columnLabel(count)}
					class={cn(
						"flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-lg border-[1.5px] px-1.5 py-3 transition-colors",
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
							"text-center text-[11px] leading-tight",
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

	<!-- Margens -->
	<section class="border-b border-border px-5 py-4">
		<p class="mb-3 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
			Margens (mm)
		</p>
		<div class="grid grid-cols-[1fr_auto_1fr] grid-rows-[auto_auto_auto] items-center justify-items-center gap-x-3 gap-y-2">
			{#each marginSides as side (side.key)}
				<div class={cn("flex flex-col items-center gap-1", side.class)}>
					<label
						for="margin-{mode}-{side.key}"
						class="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase"
					>
						{side.label}
					</label>
					<div class="flex w-14 items-center overflow-hidden rounded-md border border-border bg-background">
						<input
							id="margin-{mode}-{side.key}"
							type="number"
							min="0"
							max="99"
							class="w-full border-none bg-transparent py-1 text-center text-[13px] font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
							value={marginDisplayValue(side.key)}
							placeholder={marginPlaceholder(side.key)}
							onfocus={() => onMarginFocus(side.key)}
							oninput={(e) =>
								onMarginInput(side.key, (e.currentTarget as HTMLInputElement).value)}
							onblur={() => onMarginBlur(side.key)}
							onkeydown={(e) => onMarginKeydown(side.key, e)}
						/>
						<div class="flex flex-col border-l border-border">
							<button
								type="button"
								class="cursor-pointer border-none bg-muted px-1 py-0 text-[8px] leading-none text-muted-foreground hover:bg-muted/80 hover:text-foreground"
								aria-label="Aumentar {side.label.toLowerCase()}"
								onclick={() => adjustMargin(side.key, 1)}
							>
								▲
							</button>
							<button
								type="button"
								class="cursor-pointer border-none bg-muted px-1 py-0 text-[8px] leading-none text-muted-foreground hover:bg-muted/80 hover:text-foreground"
								aria-label="Diminuir {side.label.toLowerCase()}"
								onclick={() => adjustMargin(side.key, -1)}
							>
								▼
							</button>
						</div>
					</div>
				</div>
			{/each}
			<div class="col-start-2 row-start-2" aria-hidden="true">
				<div class="flex h-[68px] w-[52px] flex-col justify-center gap-1.5 rounded-sm border border-border bg-muted/30 px-2.5 py-3">
					<div class="h-0.5 w-full rounded-sm bg-border"></div>
					<div class="h-0.5 w-4/5 rounded-sm bg-border"></div>
					<div class="h-0.5 w-3/5 rounded-sm bg-border"></div>
				</div>
			</div>
		</div>
	</section>

	<!-- Tipografia — rows driven by TYPOGRAPHY_UI (add levels there to extend) -->
	<section class="min-w-0 px-5 py-4">
		<p class="mb-3 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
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
						"w-8 shrink-0 text-[13px]",
						row.level === "body"
							? "text-xs text-muted-foreground"
							: "font-bold uppercase",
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
						class="w-9 rounded-md border border-border py-1 text-center text-[13px] font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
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
					class="flex min-w-0 flex-1 overflow-hidden rounded-md border border-border bg-muted/50"
					role="group"
					aria-label="{row.label} peso"
				>
					{#each row.weights as option (option.value)}
						<button
							type="button"
							class={cn(
								"min-w-0 flex-1 cursor-pointer truncate border-none bg-transparent px-1 py-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground",
								entry.weight === option.value &&
									"m-px rounded-[5px] bg-background font-semibold text-foreground shadow-[0_0_0_1px_var(--border)]",
							)}
							onclick={() =>
								setTypographyWeight(
									row.level,
									option.value as HeadingWeight | BodyWeight,
								)}
						>
							{option.label}
						</button>
					{/each}
				</div>
			</div>
		{/each}

		{#if chromeTypographyUi.length > 0}
			<div class="my-3 h-px bg-border"></div>
			<p class="mb-3 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
				Chrome da página
			</p>
			{#each chromeTypographyUi as row (row.level)}
				{@const entry = value.typography[row.level]}
				<div class="mb-2.5 flex min-w-0 items-center gap-2">
					<span class="w-16 shrink-0 text-[11px] text-muted-foreground">
						{row.label}
					</span>
					<div class="flex shrink-0 items-center gap-1">
						<input
							type="number"
							min="1"
							max="200"
							aria-label="{row.label} tamanho"
							class="w-9 rounded-md border border-border py-1 text-center text-[13px] font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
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
					<div
						class="flex min-w-0 flex-1 overflow-hidden rounded-md border border-border bg-muted/50"
						role="group"
						aria-label="{row.label} peso"
					>
						{#each row.weights as option (option.value)}
							<button
								type="button"
								class={cn(
									"min-w-0 flex-1 cursor-pointer truncate border-none bg-transparent px-1 py-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground",
									entry.weight === option.value &&
										"m-px rounded-[5px] bg-background font-semibold text-foreground shadow-[0_0_0_1px_var(--border)]",
								)}
								onclick={() =>
									setTypographyWeight(
										row.level,
										option.value as HeadingWeight | BodyWeight,
									)}
							>
								{option.label}
							</button>
						{/each}
					</div>
				</div>
			{/each}
		{/if}
	</section>
</div>
