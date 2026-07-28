<script lang="ts">
	import Columns2 from "@lucide/svelte/icons/columns-2";
	import Columns3 from "@lucide/svelte/icons/columns-3";
	import Square from "@lucide/svelte/icons/square";
	import type { Editor } from "svelte-tiptap";
	import { Label } from "$lib/components/ui/label";
	import * as RadioGroup from "$lib/components/ui/radio-group";
	import * as Select from "$lib/components/ui/select";
	import * as ToggleGroup from "$lib/components/ui/toggle-group";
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
	} from "$lib/editor/types";
	import { getScopedPageLayout } from "$lib/editor/utils/pageLayout";
	import EditorSidebarSection from "./EditorSidebarSection.svelte";

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();

	let layoutScope = $state<LayoutApplyScope>("page");

	const pageLayout = $derived.by(() => {
		void revision;
		return getScopedPageLayout(editor, layoutScope);
	});

	const columnIcons: Record<ColumnCount, typeof Square> = {
		1: Square,
		2: Columns2,
		3: Columns3,
	};

	const marginLabel = $derived(
		MARGIN_PRESET_LABELS[pageLayout.marginPreset] ?? "Margens",
	);
	const spacingLabel = $derived(
		SPACING_PRESET_LABELS[pageLayout.spacingPreset] ?? "Espaçamento",
	);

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
	<div class="flex flex-col gap-2">
		<Label class="text-xs">Escopo</Label>
		<RadioGroup.Root bind:value={layoutScope} class="gap-1.5">
			{#each LAYOUT_APPLY_SCOPES as scope (scope)}
				<div class="flex items-center gap-2">
					<RadioGroup.Item value={scope} id="layout-scope-{scope}" />
					<Label for="layout-scope-{scope}" class="cursor-pointer font-normal">
						{LAYOUT_APPLY_SCOPE_LABELS[scope]}
					</Label>
				</div>
			{/each}
		</RadioGroup.Root>
	</div>

	<div class="flex flex-col gap-1.5">
		<Label class="text-xs">Colunas</Label>
		<ToggleGroup.Root
			type="single"
			variant="outline"
			size="sm"
			value={String(pageLayout.columns)}
			onValueChange={(value) => {
				if (!value) return;
				const next = Number(value);
				if (next === 1 || next === 2 || next === 3) {
					setColumns(next);
				}
			}}
		>
			{#each COLUMN_COUNTS as count (count)}
				{@const Icon = columnIcons[count]}
				<ToggleGroup.Item
					value={String(count)}
					aria-label="{count} coluna{count > 1 ? 's' : ''}"
				>
					<Icon class="size-4" />
				</ToggleGroup.Item>
			{/each}
		</ToggleGroup.Root>
	</div>

	<div class="flex flex-col gap-1.5">
		<Label class="text-xs">Margens</Label>
		<Select.Root
			type="single"
			value={pageLayout.marginPreset}
			onValueChange={(value) => {
				if (value) setMarginPreset(value as MarginPreset);
			}}
		>
			<Select.Trigger class="w-full">
				{marginLabel}
			</Select.Trigger>
			<Select.Content>
				{#each MARGIN_PRESETS as preset (preset)}
					<Select.Item value={preset} label={MARGIN_PRESET_LABELS[preset]}>
						{MARGIN_PRESET_LABELS[preset]}
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	</div>

	<div class="flex flex-col gap-1.5">
		<Label class="text-xs">Espaçamento</Label>
		<Select.Root
			type="single"
			value={pageLayout.spacingPreset}
			onValueChange={(value) => {
				if (value) setSpacingPreset(value as SpacingPreset);
			}}
		>
			<Select.Trigger class="w-full">
				{spacingLabel}
			</Select.Trigger>
			<Select.Content>
				{#each SPACING_PRESETS as preset (preset)}
					<Select.Item value={preset} label={SPACING_PRESET_LABELS[preset]}>
						{SPACING_PRESET_LABELS[preset]}
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	</div>
</EditorSidebarSection>
