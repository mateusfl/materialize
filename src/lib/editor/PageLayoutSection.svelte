<script lang="ts">
	import Columns2 from 'lucide-svelte/icons/columns-2';
	import Columns3 from 'lucide-svelte/icons/columns-3';
	import Square from 'lucide-svelte/icons/square';
	import type { Editor } from 'svelte-tiptap';
	import EditorSidebarSection from './EditorSidebarSection.svelte';
	import {
		COLUMN_COUNTS,
		type ColumnCount,
		LAYOUT_APPLY_SCOPE_LABELS,
		LAYOUT_APPLY_SCOPES,
		type LayoutApplyScope,
		MARGIN_PRESET_LABELS,
		MARGIN_PRESETS,
		type MarginPreset,
		SPACING_PRESET_LABELS,
		SPACING_PRESETS,
		type SpacingPreset,
	} from './types';
	import { getScopedPageLayout } from './utils/pageLayout';

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();

	let layoutScope = $state<LayoutApplyScope>('page');

	const iconBtn =
		'inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 disabled:opacity-40';
	const iconBtnActive =
		'bg-stone-900 text-white hover:bg-stone-800 hover:text-white';

	const selectClass =
		'h-9 w-full rounded-md border border-stone-200 bg-white px-2.5 text-sm text-stone-700 outline-none hover:border-stone-300 focus:border-stone-400';

	const scopeRadioClass =
		'flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-stone-600 transition-colors has-[:checked]:bg-stone-900 has-[:checked]:text-white';

	const pageLayout = $derived.by(() => {
		void revision;
		return getScopedPageLayout(editor, layoutScope);
	});

	const columnIcons: Record<ColumnCount, typeof Square> = {
		1: Square,
		2: Columns2,
		3: Columns3,
	};

	function setColumns(columns: ColumnCount) {
		editor.chain().focus().setPageLayout({ columns }, { scope: layoutScope }).run();
	}

	function setMarginPreset(marginPreset: MarginPreset) {
		editor
			.chain()
			.focus()
			.setPageLayout({ marginPreset }, { scope: layoutScope })
			.run();
	}

	function setSpacingPreset(spacingPreset: SpacingPreset) {
		editor
			.chain()
			.focus()
			.setPageLayout({ spacingPreset }, { scope: layoutScope })
			.run();
	}
</script>

<EditorSidebarSection title="Diagramação">
	<fieldset class="m-0 flex flex-col gap-1">
		<legend class="mb-1 text-xs font-medium text-stone-600">Escopo</legend>
		{#each LAYOUT_APPLY_SCOPES as scope (scope)}
			<label class={scopeRadioClass}>
				<input
					class="sr-only"
					type="radio"
					name="diagram-layout-scope"
					value={scope}
					checked={layoutScope === scope}
					onchange={() => {
						layoutScope = scope;
					}}
				/>
				<span>{LAYOUT_APPLY_SCOPE_LABELS[scope]}</span>
			</label>
		{/each}
	</fieldset>

	<fieldset class="m-0">
		<legend class="mb-1.5 text-xs font-medium text-stone-600">Colunas</legend>
		<div class="flex gap-1">
			{#each COLUMN_COUNTS as count (count)}
				{@const Icon = columnIcons[count]}
				<button
					type="button"
					class="{iconBtn} {pageLayout.columns === count ? iconBtnActive : ''}"
					title="{count} coluna{count > 1 ? 's' : ''}"
					aria-pressed={pageLayout.columns === count}
					onclick={() => setColumns(count)}
				>
					<Icon size={16} strokeWidth={2} />
				</button>
			{/each}
		</div>
	</fieldset>

	<label class="flex flex-col gap-1">
		<span class="text-xs font-medium text-stone-600">Margens</span>
		<select
			class={selectClass}
			aria-label="Preset de margens"
			value={pageLayout.marginPreset}
			onchange={(e) =>
				setMarginPreset(
					(e.currentTarget as HTMLSelectElement).value as MarginPreset,
				)}
		>
			{#each MARGIN_PRESETS as preset (preset)}
				<option value={preset}>{MARGIN_PRESET_LABELS[preset]}</option>
			{/each}
		</select>
	</label>

	<label class="flex flex-col gap-1">
		<span class="text-xs font-medium text-stone-600">Espaçamento</span>
		<select
			class={selectClass}
			aria-label="Preset de espaçamento"
			value={pageLayout.spacingPreset}
			onchange={(e) =>
				setSpacingPreset(
					(e.currentTarget as HTMLSelectElement).value as SpacingPreset,
				)}
		>
			{#each SPACING_PRESETS as preset (preset)}
				<option value={preset}>{SPACING_PRESET_LABELS[preset]}</option>
			{/each}
		</select>
	</label>
</EditorSidebarSection>
