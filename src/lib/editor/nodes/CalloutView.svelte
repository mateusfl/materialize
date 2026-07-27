<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import {
		CALLOUT_LABELS,
		CALLOUT_VARIANT_CLASSES,
		type CalloutVariant,
		isCalloutVariant,
	} from '../types';

	let { node, updateAttributes }: NodeViewProps = $props();

	const variant = $derived(
		isCalloutVariant(node.attrs.variant)
			? (node.attrs.variant as CalloutVariant)
			: 'conceituacao',
	);

	const titleAttr = $derived((node.attrs.title as string | null) ?? null);
	const defaultLabel = $derived(CALLOUT_LABELS[variant]);
	const displayTitle = $derived(titleAttr ?? defaultLabel);
	const ariaLabel = $derived(`Callout: ${displayTitle}`);
</script>

<NodeViewWrapper>
	<aside
		class="my-4 min-w-0 rounded-lg border-l-4 px-4 py-3 {CALLOUT_VARIANT_CLASSES[variant]}"
		role="note"
		aria-label={ariaLabel}
		data-variant={variant}
	>
		<div
			class="mb-2 flex items-center justify-between gap-2"
			contenteditable="false"
		>
			<input
				type="text"
				class="min-w-0 flex-1 border-none bg-transparent p-0 text-sm font-bold tracking-wide uppercase text-inherit outline-none focus:ring-0"
				value={displayTitle}
				aria-label="Título do callout"
				oninput={(e) => {
					const value = (e.currentTarget as HTMLInputElement).value;
					const trimmed = value.trim();
					updateAttributes({
						title:
							trimmed === "" || trimmed === defaultLabel ? null : value,
					});
				}}
			/>
			<select
				class="rounded border border-stone-300 bg-white px-1.5 py-0.5 text-xs"
				value={variant}
				onchange={(e) => {
					const value = (e.currentTarget as HTMLSelectElement).value;
					if (isCalloutVariant(value)) {
						updateAttributes({ variant: value, title: null });
					}
				}}
			>
				{#each Object.entries(CALLOUT_LABELS) as [key, text] (key)}
					<option value={key}>{text}</option>
				{/each}
			</select>
		</div>
		<div class="pl-2 [&_p]:my-1">
			<NodeViewContent />
		</div>
	</aside>
</NodeViewWrapper>
