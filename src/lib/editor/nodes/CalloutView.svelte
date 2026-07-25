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

	const label = $derived(
		(node.attrs.title as string | null) ?? CALLOUT_LABELS[variant],
	);

	const ariaLabel = $derived(`Callout: ${label}`);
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
			<span class="text-sm font-bold tracking-wide uppercase">{label}</span>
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
