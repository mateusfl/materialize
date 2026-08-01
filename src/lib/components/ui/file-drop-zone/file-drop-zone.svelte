<script lang="ts">
	import Upload from "@lucide/svelte/icons/upload";
	import { cn } from "$lib/utils.js";

	type Props = {
		accept?: string;
		fileName?: string | null;
		emptyLabel?: string;
		emptyHint?: string;
		filledHint?: string;
		disabled?: boolean;
		class?: string;
		onFile?: (file: File) => void;
	};

	let {
		accept = "*/*",
		fileName = null,
		emptyLabel = "Solte um arquivo aqui ou clique para escolher",
		emptyHint = "",
		filledHint = "Solte outro arquivo ou clique para trocar",
		disabled = false,
		class: className,
		onFile,
	}: Props = $props();

	let dragging = $state(false);

	function takeFile(file: File | undefined) {
		if (!file || disabled) return;
		onFile?.(file);
	}

	function onFileInputChange(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		takeFile(input.files?.[0]);
		input.value = "";
	}

	function onDrop(event: DragEvent) {
		event.preventDefault();
		dragging = false;
		takeFile(event.dataTransfer?.files?.[0]);
	}
</script>

<label
	class={cn(
		"flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-3 py-5 text-center transition-colors",
		dragging
			? "border-foreground bg-muted/60"
			: "border-border bg-muted/30 hover:bg-muted/50",
		disabled && "pointer-events-none opacity-50",
		className,
	)}
	ondragenter={(event) => {
		event.preventDefault();
		if (!disabled) dragging = true;
	}}
	ondragover={(event) => {
		event.preventDefault();
		if (!disabled) dragging = true;
	}}
	ondragleave={() => {
		dragging = false;
	}}
	ondrop={onDrop}
>
	<input
		type="file"
		{accept}
		class="sr-only"
		{disabled}
		onchange={onFileInputChange}
	/>
	<Upload class="text-muted-foreground size-5" aria-hidden="true" />
	{#if fileName}
		<p class="text-foreground text-xs font-medium">{fileName}</p>
		<p class="text-muted-foreground text-[11px]">{filledHint}</p>
	{:else}
		<p class="text-foreground text-xs font-medium">{emptyLabel}</p>
		{#if emptyHint}
			<p class="text-muted-foreground text-[11px]">{emptyHint}</p>
		{/if}
	{/if}
</label>
