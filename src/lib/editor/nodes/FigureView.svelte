<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewWrapper } from 'svelte-tiptap';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import BlockConfigChrome from '$lib/components/editor/BlockConfigChrome.svelte';

	let { node, updateAttributes }: NodeViewProps = $props();

	let imageError = $state(false);
	let altError = $state(false);
	let open = $state(false);

	let draftSrc = $state('');
	let draftAlt = $state('');
	let draftCaption = $state('');

	const src = $derived((node.attrs.src as string) ?? '');
	const alt = $derived((node.attrs.alt as string) ?? '');
	const caption = $derived((node.attrs.caption as string) ?? '');

	const canSave = $derived(draftAlt.trim().length > 0);

	function handleOpenChange(next: boolean) {
		open = next;
		if (next) {
			draftSrc = src;
			draftAlt = alt;
			draftCaption = caption;
			altError = false;
		}
	}

	function handleSave(): boolean {
		if (!draftAlt.trim()) {
			altError = true;
			return false;
		}
		imageError = false;
		updateAttributes({
			src: draftSrc,
			alt: draftAlt,
			caption: draftCaption,
		});
		return true;
	}
</script>

<NodeViewWrapper>
	<BlockConfigChrome
		title="Configurar figura"
		description="URL, texto alternativo e legenda da imagem."
		bind:open
		onOpenChange={handleOpenChange}
		onSave={handleSave}
		canSave={canSave}
	>
		<figure
			class="my-4 overflow-hidden rounded-lg border border-stone-200"
			data-type="figure"
		>
			{#if !src}
				<div
					class="bg-stone-100 p-8 text-center text-sm text-stone-500"
					contenteditable="false"
				>
					Informe a URL da imagem
				</div>
			{:else if imageError}
				<div
					class="bg-red-50 p-8 text-center text-sm text-red-700"
					contenteditable="false"
					role="alert"
				>
					Não foi possível carregar a imagem
				</div>
			{:else}
				<img
					class="mx-auto mt-3 block max-w-[calc(100%-1.5rem)] rounded"
					{src}
					{alt}
					onerror={() => {
						imageError = true;
					}}
					contenteditable="false"
				/>
			{/if}
			{#if caption}
				<figcaption
					class="px-3 pb-3 text-center text-sm text-stone-500 italic"
					contenteditable="false"
				>
					{caption}
				</figcaption>
			{/if}
		</figure>

		{#snippet form()}
			<div class="flex flex-col gap-1">
				<Label class="text-xs text-stone-500">URL da imagem</Label>
				<Input
					type="url"
					value={draftSrc}
					placeholder="https://..."
					oninput={(e) => {
						draftSrc = (e.currentTarget as HTMLInputElement).value;
					}}
				/>
			</div>
			<div class="flex flex-col gap-1">
				<Label class="text-xs text-stone-500">Texto alternativo (obrigatório)</Label>
				<Input
					type="text"
					class={altError && !draftAlt.trim() ? 'border-destructive' : ''}
					value={draftAlt}
					placeholder="Descreva a imagem"
					required
					oninput={(e) => {
						const value = (e.currentTarget as HTMLInputElement).value;
						draftAlt = value;
						altError = value.trim().length === 0;
					}}
					onblur={() => {
						altError = !draftAlt.trim();
					}}
				/>
				{#if altError && !draftAlt.trim()}
					<span class="text-destructive text-xs">Alt é obrigatório</span>
				{/if}
			</div>
			<div class="flex flex-col gap-1">
				<Label class="text-xs text-stone-500">Legenda (opcional)</Label>
				<Input
					type="text"
					value={draftCaption}
					placeholder="Figura 1 — ..."
					oninput={(e) => {
						draftCaption = (e.currentTarget as HTMLInputElement).value;
					}}
				/>
			</div>
		{/snippet}
	</BlockConfigChrome>
</NodeViewWrapper>
