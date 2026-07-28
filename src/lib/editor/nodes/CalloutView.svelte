<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import * as Select from '$lib/components/ui/select';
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
	const variantLabel = $derived(CALLOUT_LABELS[variant]);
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
			<Select.Root
				type="single"
				value={variant}
				onValueChange={(value) => {
					if (typeof value === 'string' && isCalloutVariant(value)) {
						updateAttributes({ variant: value, title: null });
					}
				}}
			>
				<Select.Trigger size="sm" class="h-7 w-[9rem] text-xs">
					{variantLabel}
				</Select.Trigger>
				<Select.Content>
					{#each Object.entries(CALLOUT_LABELS) as [key, text] (key)}
						<Select.Item value={key} label={text}>{text}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</div>
		<div class="pl-2 [&_p]:my-1">
			<NodeViewContent />
		</div>
	</aside>
</NodeViewWrapper>
