<script lang="ts">
	import { onDestroy } from "svelte";
	import Check from "@lucide/svelte/icons/check";
	import Copy from "@lucide/svelte/icons/copy";
	import Download from "@lucide/svelte/icons/download";
	import { Button } from "$lib/components/ui/button";
	import * as Drawer from "$lib/components/ui/drawer";
	import { ScrollArea } from "$lib/components/ui/scroll-area";

	type Props = {
		open?: boolean;
		json: string;
	};

	let { open = $bindable(false), json }: Props = $props();

	let copied = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;

	const hasJson = $derived(Boolean(json));

	async function copyJson() {
		if (!json) return;
		try {
			await navigator.clipboard.writeText(json);
			copied = true;
			clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => {
				copied = false;
			}, 2000);
		} catch (err) {
			console.warn("Failed to copy JSON", err);
		}
	}

	function downloadJson() {
		if (!json) return;
		const blob = new Blob([json], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "materialize-document.json";
		a.click();
		URL.revokeObjectURL(url);
	}

	onDestroy(() => {
		clearTimeout(copyTimeout);
	});
</script>

<Drawer.Root direction="right" bind:open shouldScaleBackground={false}>
	<Drawer.Content
		class="h-full data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md"
		aria-label="JSON do documento"
	>
		<Drawer.Header class="text-start">
			<Drawer.Title>JSON do documento</Drawer.Title>
			<Drawer.Description>
				Prévia somente leitura do documento TipTap em JSON.
			</Drawer.Description>
		</Drawer.Header>
		<div class="flex min-h-0 flex-1 flex-col overflow-hidden" data-vaul-no-drag>
			<div class="flex shrink-0 items-center gap-2 px-4 pb-2">
				<Button
					variant="outline"
					size="sm"
					disabled={!hasJson}
					aria-label={copied ? "JSON copiado" : "Copiar JSON"}
					onclick={copyJson}
				>
					{#if copied}
						<Check class="size-3.5" />
						Copiado
					{:else}
						<Copy class="size-3.5" />
						Copiar
					{/if}
				</Button>
				<Button
					variant="outline"
					size="sm"
					disabled={!hasJson}
					aria-label="Baixar JSON"
					onclick={downloadJson}
				>
					<Download class="size-3.5" />
					Baixar
				</Button>
			</div>
			<div class="min-h-0 flex-1 overflow-hidden px-4 pb-4">
				<ScrollArea class="h-full">
					<pre
						class="bg-muted/50 text-foreground rounded-md border border-border p-3 text-[11px] leading-snug whitespace-pre-wrap break-all select-text"
					><code>{json}</code></pre>
				</ScrollArea>
			</div>
		</div>
	</Drawer.Content>
</Drawer.Root>
