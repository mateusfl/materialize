<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import BlockConfigChrome from '$lib/components/editor/BlockConfigChrome.svelte';
	import { BLOCK_CONFIG_SCHEMAS } from '$lib/editor/blockConfig';
	import { mergeBlockClassName } from '$lib/editor/blockStyle';
	import {
		CALLOUT_LABELS,
		type CalloutVariant,
		isCalloutVariant,
	} from '../types';

	let { node, updateAttributes }: NodeViewProps = $props();

	const schema = BLOCK_CONFIG_SCHEMAS.callout;

	const variant = $derived(
		isCalloutVariant(node.attrs.variant)
			? (node.attrs.variant as CalloutVariant)
			: 'conceituacao',
	);

	const titleAttr = $derived((node.attrs.title as string | null) ?? null);
	const className = $derived((node.attrs.className as string) ?? '');
	const defaultLabel = $derived(CALLOUT_LABELS[variant]);
	const displayTitle = $derived(titleAttr ?? defaultLabel);
	const ariaLabel = $derived(`Callout: ${displayTitle}`);
	const shellClass = $derived(mergeBlockClassName('my-4 min-w-0', className));

	function handleSave(attrs?: Record<string, unknown>): boolean {
		if (!attrs) return false;
		updateAttributes(attrs);
		return true;
	}
</script>

<NodeViewWrapper>
	<BlockConfigChrome
		{schema}
		nodeAttrs={{ variant, title: titleAttr, className }}
		title={schema.title}
		description={schema.description}
		onSave={handleSave}
	>
		<aside
			class={shellClass}
			role="note"
			aria-label={ariaLabel}
			data-variant={variant}
		>
			<div class="mb-2" contenteditable="false">
				<p class="text-sm font-bold tracking-wide uppercase text-inherit">
					{displayTitle}
				</p>
			</div>
			<div class="pl-2 [&_p]:my-1">
				<NodeViewContent />
			</div>
		</aside>
	</BlockConfigChrome>
</NodeViewWrapper>
