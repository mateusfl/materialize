<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewWrapper } from 'svelte-tiptap';

	let { node, updateAttributes }: NodeViewProps = $props();

	let imageError = $state(false);
	let altError = $state(false);

	const src = $derived((node.attrs.src as string) ?? '');
	const alt = $derived((node.attrs.alt as string) ?? '');
	const caption = $derived((node.attrs.caption as string) ?? '');

	const fieldClass =
		'rounded border border-stone-300 px-2 py-1.5 text-sm outline-none focus:border-stone-500';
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
			<label class="flex flex-col gap-1 text-xs text-stone-500">
				<span>URL da imagem</span>
				<input
					class={fieldClass}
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
			</label>
			<label class="flex flex-col gap-1 text-xs text-stone-500">
				<span>Texto alternativo (obrigatório)</span>
				<input
					class="{fieldClass} {altError && !alt.trim()
						? 'border-red-500'
						: ''}"
					type="text"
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
					<span class="text-xs text-red-500">Alt é obrigatório</span>
				{/if}
			</label>
			<label class="flex flex-col gap-1 text-xs text-stone-500">
				<span>Legenda (opcional)</span>
				<input
					class={fieldClass}
					type="text"
					value={caption}
					placeholder="Figura 1 — ..."
					oninput={(e) =>
						updateAttributes({
							caption: (e.currentTarget as HTMLInputElement).value,
						})}
				/>
			</label>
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
