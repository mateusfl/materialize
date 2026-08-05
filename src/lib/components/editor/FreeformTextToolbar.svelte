<script lang="ts">
	import AlignCenter from "@lucide/svelte/icons/align-center";
	import AlignLeft from "@lucide/svelte/icons/align-left";
	import AlignRight from "@lucide/svelte/icons/align-right";
	import { Button } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import {
		type FreeformTypography,
		type TextAlign,
		normalizeFreeformTypography,
	} from "$lib/editor/freeform/geometry";

	type Props = {
		value: Partial<FreeformTypography>;
		onChange: (partial: Partial<FreeformTypography>) => void;
	};

	let { value, onChange }: Props = $props();

	const typo = $derived(normalizeFreeformTypography(value));

	const families = [
		{
			label: "Sans",
			value: '"Roboto Variable", Roboto, "Helvetica Neue", Arial, sans-serif',
		},
		{
			label: "Serif",
			value: 'Georgia, "Times New Roman", Times, serif',
		},
		{
			label: "Mono",
			value: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
		},
	] as const;

	function setAlign(textAlign: TextAlign) {
		onChange({ textAlign });
	}
</script>

<div
	class="freeform-text-toolbar pointer-events-auto flex flex-wrap items-center gap-1 rounded-md border border-border bg-background/95 px-1.5 py-1 shadow-md backdrop-blur-sm"
	contenteditable="false"
	role="toolbar"
	tabindex="-1"
	aria-label="Formatação do texto"
	onpointerdown={(e) => e.stopPropagation()}
>
	<select
		class="h-9 max-w-[7.5rem] rounded border border-border bg-background px-1 text-xs"
		value={typo.fontFamily}
		onchange={(e) =>
			onChange({ fontFamily: (e.currentTarget as HTMLSelectElement).value })}
	>
		{#each families as fam (fam.label)}
			<option value={fam.value}>{fam.label}</option>
		{/each}
	</select>
	<Input
		type="number"
		min={8}
		max={96}
		class="h-9 w-14 px-1 text-xs"
		value={String(typo.fontSize)}
		oninput={(e) => {
			const n = Number.parseFloat((e.currentTarget as HTMLInputElement).value);
			if (Number.isFinite(n)) onChange({ fontSize: n });
		}}
	/>
	<input
		type="color"
		class="size-9 cursor-pointer rounded border border-border bg-background p-0.5"
		value={/^#[0-9a-fA-F]{6}$/.test(typo.color) ? typo.color : "#1c1917"}
		onchange={(e) =>
			onChange({ color: (e.currentTarget as HTMLInputElement).value })}
		aria-label="Cor do texto"
	/>
	<div class="mx-0.5 h-6 w-px bg-border"></div>
	<Button
		type="button"
		variant={typo.textAlign === "left" ? "secondary" : "ghost"}
		size="icon"
		class="size-9"
		aria-label="Alinhar à esquerda"
		onclick={() => setAlign("left")}
	>
		<AlignLeft class="size-3.5" />
	</Button>
	<Button
		type="button"
		variant={typo.textAlign === "center" ? "secondary" : "ghost"}
		size="icon"
		class="size-9"
		aria-label="Centralizar"
		onclick={() => setAlign("center")}
	>
		<AlignCenter class="size-3.5" />
	</Button>
	<Button
		type="button"
		variant={typo.textAlign === "right" ? "secondary" : "ghost"}
		size="icon"
		class="size-9"
		aria-label="Alinhar à direita"
		onclick={() => setAlign("right")}
	>
		<AlignRight class="size-3.5" />
	</Button>
</div>
