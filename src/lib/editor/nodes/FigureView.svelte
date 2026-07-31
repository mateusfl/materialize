<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewWrapper } from 'svelte-tiptap';
	import BlockConfigChrome from '$lib/components/editor/BlockConfigChrome.svelte';
	import { BLOCK_CONFIG_SCHEMAS } from '$lib/editor/blockConfig';
	import { mergeBlockClassName } from '$lib/editor/blockStyle';

	let { node, updateAttributes }: NodeViewProps = $props();

	let imageError = $state(false);

	const schema = BLOCK_CONFIG_SCHEMAS.figure;
	const src = $derived((node.attrs.src as string) ?? '');
	const alt = $derived((node.attrs.alt as string) ?? '');
	const caption = $derived((node.attrs.caption as string) ?? '');
	const className = $derived((node.attrs.className as string) ?? '');
	const shellClass = $derived(
		mergeBlockClassName('my-4 min-w-0 overflow-hidden', className),
	);

	function handleSave(attrs?: Record<string, unknown>): boolean {
		if (!attrs) return false;
		imageError = false;
		updateAttributes(attrs);
		return true;
	}
</script>

<NodeViewWrapper>
	<BlockConfigChrome
		{schema}
		nodeAttrs={{ src, alt, caption, className }}
		title={schema.title}
		description={schema.description}
		onSave={handleSave}
	>
		<figure class={shellClass} data-type="figure">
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
					class="mx-auto mt-3 block max-w-[calc(100%-1.5rem)]"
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
	</BlockConfigChrome>
</NodeViewWrapper>
