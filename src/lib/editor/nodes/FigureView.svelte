<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewWrapper } from 'svelte-tiptap';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	let { node, updateAttributes }: NodeViewProps = $props();

	let imageError = $state(false);
	let altError = $state(false);

	const src = $derived((node.attrs.src as string) ?? '');
	const alt = $derived((node.attrs.alt as string) ?? '');
	const caption = $derived((node.attrs.caption as string) ?? '');
</script>

<NodeViewWrapper>
	<figure
		class="my-4 overflow-hidden rounded-lg border border-stone-200"
		data-type="figure"
	>
		<div
			class="flex flex-col gap-2 border-b border-stone-200 bg-stone-50 p-3"
			contenteditable="false"
		>
			<div class="flex flex-col gap-1">
				<Label class="text-xs text-stone-500">URL da imagem</Label>
				<Input
					type="url"
					value={src}
					placeholder="https://..."
					oninput={(e) => {
						imageError = false;
						updateAttributes({
							src: (e.currentTarget as HTMLInputElement).value,
						});
					}}
				/>
			</div>
			<div class="flex flex-col gap-1">
				<Label class="text-xs text-stone-500">Texto alternativo (obrigatório)</Label>
				<Input
					type="text"
					class={altError && !alt.trim() ? 'border-destructive' : ''}
					value={alt}
					placeholder="Descreva a imagem"
					required
					oninput={(e) => {
						const value = (e.currentTarget as HTMLInputElement).value;
						altError = value.trim().length === 0;
						updateAttributes({ alt: value });
					}}
					onblur={() => {
						altError = !alt.trim();
					}}
				/>
				{#if altError && !alt.trim()}
					<span class="text-destructive text-xs">Alt é obrigatório</span>
				{/if}
			</div>
			<div class="flex flex-col gap-1">
				<Label class="text-xs text-stone-500">Legenda (opcional)</Label>
				<Input
					type="text"
					value={caption}
					placeholder="Figura 1 — ..."
					oninput={(e) =>
						updateAttributes({
							caption: (e.currentTarget as HTMLInputElement).value,
						})}
				/>
			</div>
		</div>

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
</NodeViewWrapper>
