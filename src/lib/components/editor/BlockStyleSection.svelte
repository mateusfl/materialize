<script lang="ts">
	import {
		BG_SWATCHES,
		BORDER_COLOR_SWATCHES,
		BORDER_MODE_OPTIONS,
		BORDER_WIDTH_OPTIONS,
		PADDING_OPTIONS,
		ROUNDED_OPTIONS,
		SIDE_LABELS,
		type BlockStyleState,
		type BorderSide,
		type BorderWidthToken,
		type PaddingToken,
	} from '$lib/editor/blockStyle';
	import { cn } from '$lib/utils';

	type Props = {
		value: BlockStyleState;
	};

	let { value = $bindable() }: Props = $props();

	let activeSide = $state<BorderSide>('t');

	const compassSides: BorderSide[] = ['t', 'l', 'r', 'b'];

	const padPreviewPx: Record<PaddingToken, number> = {
		'0': 2,
		'1': 4,
		'2': 6,
		'3': 8,
		'4': 10,
		'6': 14,
		'8': 18,
	};

	const widthPx: Record<BorderWidthToken, number> = {
		'0': 0,
		'1': 1,
		'2': 2,
		'4': 4,
	};

	const colorHex: Record<string, string> = Object.fromEntries(
		BORDER_COLOR_SWATCHES.map((s) => [s.token, s.preview]),
	);

	const borderPreviewStyle = $derived({
		borderStyle: 'solid',
		borderWidth: `${widthPx[value.borderWidths.t]}px ${widthPx[value.borderWidths.r]}px ${widthPx[value.borderWidths.b]}px ${widthPx[value.borderWidths.l]}px`,
		borderColor: `${colorHex[value.borderColors.t]} ${colorHex[value.borderColors.r]} ${colorHex[value.borderColors.b]} ${colorHex[value.borderColors.l]}`,
	});

	const padInset = $derived(
		`${padPreviewPx[value.paddingTop]}px ${padPreviewPx[value.paddingRight]}px ${padPreviewPx[value.paddingBottom]}px ${padPreviewPx[value.paddingLeft]}px`,
	);

	function setPad(side: BorderSide, raw: string) {
		const token = raw as PaddingToken;
		if (side === 't') value = { ...value, paddingTop: token };
		else if (side === 'r') value = { ...value, paddingRight: token };
		else if (side === 'b') value = { ...value, paddingBottom: token };
		else value = { ...value, paddingLeft: token };
	}

	function padValue(side: BorderSide): PaddingToken {
		if (side === 't') return value.paddingTop;
		if (side === 'r') return value.paddingRight;
		if (side === 'b') return value.paddingBottom;
		return value.paddingLeft;
	}

	function setActiveSide(side: BorderSide) {
		activeSide = side;
	}
</script>

<section class="flex flex-col gap-3 border-t border-stone-100 pt-3" aria-labelledby="block-style-heading">
	<p
		id="block-style-heading"
		class="text-xs font-semibold text-muted-foreground"
	>
		Estilo
	</p>

	<!-- Background -->
	<div class="flex flex-col gap-1.5">
		<span class="text-xs font-semibold text-muted-foreground">Cor de fundo</span>
		<div class="flex flex-wrap gap-2" role="listbox" aria-label="Cor de fundo">
			{#each BG_SWATCHES as swatch (swatch.token)}
				<button
					type="button"
					role="option"
					aria-selected={value.bg === swatch.token}
					aria-label={swatch.label}
					title={swatch.label}
					class={cn(
						'size-7 shrink-0 cursor-pointer rounded-full border-2 transition-transform hover:scale-105',
						value.bg === swatch.token
							? 'border-stone-700'
							: 'border-transparent shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]',
						swatch.token === 'none' &&
							'bg-[linear-gradient(135deg,#fff_46%,#ef4444_46%,#ef4444_54%,#fff_54%)]',
					)}
					style:background={swatch.preview ?? undefined}
					onclick={() => {
						value = { ...value, bg: swatch.token };
					}}
				></button>
			{/each}
		</div>
	</div>

	<!-- Border -->
	<div class="flex flex-col gap-3 border-b border-stone-100 pb-3.5">
		<div class="flex flex-col gap-1.5">
			<span class="text-xs font-semibold text-muted-foreground">Aplicação da borda</span>
			<p class="text-xs leading-snug text-muted-foreground">
				Todas: mesma espessura e cor. Por lado: cada lado com valores próprios.
			</p>
			<div class="flex gap-1" role="group" aria-label="Aplicação da borda">
				{#each BORDER_MODE_OPTIONS as opt (opt.token)}
					<button
						type="button"
						aria-pressed={value.borderMode === opt.token}
						class={cn(
							'min-h-9 min-w-0 flex-1 cursor-pointer truncate rounded-md border px-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
							value.borderMode === opt.token
								? 'border-primary bg-primary/5 font-medium text-primary'
								: 'border-border bg-background text-muted-foreground hover:border-border/80 hover:text-foreground',
						)}
						onclick={() => {
							value = { ...value, borderMode: opt.token };
						}}
					>
						{opt.label}
					</button>
				{/each}
			</div>
		</div>

		{#if value.borderMode === 'all'}
			<div class="flex flex-col gap-3">
				<div class="flex flex-col gap-1.5">
					<span class="text-xs font-semibold text-muted-foreground">Espessura</span>
					<div
						class="flex flex-wrap gap-1"
						role="group"
						aria-label="Espessura da borda"
					>
						{#each BORDER_WIDTH_OPTIONS as w (w)}
							<button
								type="button"
								aria-pressed={value.borderWidth === w}
								class={cn(
									'min-h-9 min-w-0 flex-1 cursor-pointer truncate rounded-md border px-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
									value.borderWidth === w
										? 'border-primary bg-primary/5 font-medium text-primary'
										: 'border-border bg-background text-muted-foreground hover:border-border/80 hover:text-foreground',
								)}
								onclick={() => {
									value = { ...value, borderWidth: w };
								}}
							>
								{w}
							</button>
						{/each}
					</div>
				</div>
				<div class="flex flex-col gap-1.5">
					<span class="text-xs font-semibold text-muted-foreground">Cor da borda</span>
					<div class="flex flex-wrap gap-2" role="listbox" aria-label="Cor da borda">
						{#each BORDER_COLOR_SWATCHES as swatch (swatch.token)}
							<button
								type="button"
								role="option"
								aria-selected={value.borderColor === swatch.token}
								aria-label={swatch.label}
								title={swatch.label}
								class={cn(
									'size-7 shrink-0 cursor-pointer rounded-full border-2 transition-transform hover:scale-105',
									value.borderColor === swatch.token
										? 'border-stone-700'
										: 'border-transparent shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]',
								)}
								style:background={swatch.preview}
								onclick={() => {
									value = { ...value, borderColor: swatch.token };
								}}
							></button>
						{/each}
					</div>
				</div>
			</div>
		{:else}
			<p class="text-xs leading-snug text-muted-foreground">
				Clique no lado para editar a cor. Espessura é por campo.
			</p>
			<div
				class="grid grid-cols-[1fr_auto_1fr] grid-rows-[auto_auto_auto] items-center justify-items-center gap-x-2.5 gap-y-2"
			>
				{#each compassSides as side (side)}
					{@const pos =
						side === 't'
							? 'col-start-2 row-start-1'
							: side === 'l'
								? 'col-start-1 row-start-2 justify-self-end'
								: side === 'r'
									? 'col-start-3 row-start-2 justify-self-start'
									: 'col-start-2 row-start-3'}
					<div
						class={cn(
							'flex flex-col items-center gap-1 rounded-[10px] border-[1.5px] px-0.5 py-1 transition-colors',
							pos,
							activeSide === side
								? 'border-stone-900 bg-stone-100'
								: 'border-transparent',
						)}
					>
						<button
							type="button"
							class="cursor-pointer text-xs font-semibold text-muted-foreground hover:text-foreground"
							aria-pressed={activeSide === side}
							onclick={() => setActiveSide(side)}
						>
							{SIDE_LABELS[side]}
						</button>
						<div
							class="flex w-16 items-center overflow-hidden rounded-md border border-stone-200 bg-white"
						>
							<select
								id="bw-{side}"
								aria-label="Espessura {SIDE_LABELS[side].toLowerCase()}"
								class="w-full cursor-pointer appearance-none border-none bg-transparent py-1.5 text-center text-sm font-semibold outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
								value={value.borderWidths[side]}
								onfocus={() => setActiveSide(side)}
								onchange={(e) => {
									const w = (e.currentTarget as HTMLSelectElement).value as BorderWidthToken;
									setActiveSide(side);
									value = {
										...value,
										borderWidths: { ...value.borderWidths, [side]: w },
									};
								}}
							>
								{#each BORDER_WIDTH_OPTIONS as w (w)}
									<option value={w}>{w}</option>
								{/each}
							</select>
						</div>
					</div>
				{/each}
				<div class="col-start-2 row-start-2" aria-hidden="true">
					<div
						class="h-14 w-[72px] rounded-md bg-stone-50 transition-[border-width,border-color]"
						style:border-style={borderPreviewStyle.borderStyle}
						style:border-width={borderPreviewStyle.borderWidth}
						style:border-color={borderPreviewStyle.borderColor}
					></div>
				</div>
			</div>

			<div class="mt-1 flex flex-col gap-1.5">
				<span class="text-xs font-semibold text-muted-foreground">
					Cor da borda — {SIDE_LABELS[activeSide]}
				</span>
				<div
					class="flex flex-wrap gap-2"
					role="listbox"
					aria-label="Cor da borda do lado ativo"
				>
					{#each BORDER_COLOR_SWATCHES as swatch (swatch.token)}
						<button
							type="button"
							role="option"
							aria-selected={value.borderColors[activeSide] === swatch.token}
							aria-label={swatch.label}
							title={swatch.label}
							class={cn(
								'size-7 shrink-0 cursor-pointer rounded-full border-2 transition-transform hover:scale-105',
								value.borderColors[activeSide] === swatch.token
									? 'border-stone-700'
									: 'border-transparent shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]',
							)}
							style:background={swatch.preview}
							onclick={() => {
								value = {
									...value,
									borderColors: {
										...value.borderColors,
										[activeSide]: swatch.token,
									},
								};
							}}
						></button>
					{/each}
				</div>
			</div>
		{/if}
	</div>

	<!-- Rounded -->
	<div class="flex flex-col gap-1.5">
		<span class="text-xs font-semibold text-muted-foreground">Arredondamento</span>
		<p class="text-xs leading-snug text-muted-foreground">
			Aplica-se a todos os cantos. Padrão: nenhum.
		</p>
		<div class="flex gap-1" role="group" aria-label="Arredondamento">
			{#each ROUNDED_OPTIONS as opt (opt.token)}
				<button
					type="button"
					aria-pressed={value.rounded === opt.token}
					class={cn(
						'min-h-9 min-w-0 flex-1 cursor-pointer truncate rounded-md border px-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
						value.rounded === opt.token
							? 'border-primary bg-primary/5 font-medium text-primary'
							: 'border-border bg-background text-muted-foreground hover:border-border/80 hover:text-foreground',
					)}
					onclick={() => {
						value = { ...value, rounded: opt.token };
					}}
				>
					{opt.label}
				</button>
			{/each}
		</div>
	</div>

	<!-- Padding compass -->
	<div class="mt-1 flex flex-col gap-1.5">
		<span class="text-xs font-semibold text-muted-foreground">Padding interno</span>
		<p class="text-xs leading-snug text-muted-foreground">
			Espaçamento aplicado aos blocos dentro deste
		</p>
		<div
			class="grid grid-cols-[1fr_auto_1fr] grid-rows-[auto_auto_auto] items-center justify-items-center gap-x-2.5 gap-y-2"
		>
			{#each compassSides as side (side)}
				{@const pos =
					side === 't'
						? 'col-start-2 row-start-1'
						: side === 'l'
							? 'col-start-1 row-start-2 justify-self-end'
							: side === 'r'
								? 'col-start-3 row-start-2 justify-self-start'
								: 'col-start-2 row-start-3'}
				<div class={cn('flex flex-col items-center gap-1', pos)}>
					<label
						for="pad-{side}"
						class="text-xs font-semibold text-muted-foreground"
					>
						{SIDE_LABELS[side]}
					</label>
					<div
						class="flex w-16 items-center overflow-hidden rounded-md border border-stone-200 bg-white"
					>
						<select
							id="pad-{side}"
							aria-label="Padding {SIDE_LABELS[side].toLowerCase()}"
							class="w-full cursor-pointer appearance-none border-none bg-transparent py-1.5 text-center text-sm font-semibold outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
							value={padValue(side)}
							onchange={(e) => {
								setPad(side, (e.currentTarget as HTMLSelectElement).value);
							}}
						>
							{#each PADDING_OPTIONS as p (p)}
								<option value={p}>{p}</option>
							{/each}
						</select>
					</div>
				</div>
			{/each}
			<div class="col-start-2 row-start-2" aria-hidden="true">
				<div class="relative h-14 w-[72px] rounded-md bg-stone-50" style:border-width="0">
					<div
						class="absolute rounded-sm border border-indigo-300 bg-indigo-100 transition-[inset]"
						style:inset={padInset}
					></div>
				</div>
			</div>
		</div>
	</div>
</section>
