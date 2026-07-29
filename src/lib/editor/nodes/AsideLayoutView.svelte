<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import BlockConfigChrome from '$lib/components/editor/BlockConfigChrome.svelte';
	import { BLOCK_CONFIG_SCHEMAS } from '$lib/editor/blockConfig';
	import { isAsideRatio, isAsideSide, type AsideRatio, type AsideSide } from '../types';

	let { node, updateAttributes }: NodeViewProps = $props();

	const schema = BLOCK_CONFIG_SCHEMAS.asideLayout;

	const side = $derived(
		isAsideSide(node.attrs.side) ? (node.attrs.side as AsideSide) : 'left',
	);
	const ratio = $derived(
		isAsideRatio(node.attrs.ratio) ? (node.attrs.ratio as AsideRatio) : '1-3',
	);
	const gridColumns = $derived(ratio === '1-2' ? '1fr 2fr' : '1fr 3fr');

	function handleSave(attrs?: Record<string, unknown>): boolean {
		if (!attrs) return false;
		updateAttributes(attrs);
		return true;
	}
</script>

<NodeViewWrapper class="w-full">
	<BlockConfigChrome
		{schema}
		nodeAttrs={{ side, ratio }}
		title={schema.title}
		description={schema.description}
		onSave={handleSave}
		settingsClass={side === 'left'
			? 'top-0 left-2 right-auto'
			: 'top-0 right-2'}
	>
		<!--
			svelte-tiptap nests ProseMirror contentDOM inside [data-node-view-content].
			Grid must target that inner div (same pattern as ColumnLayoutView / layout.css).
		-->
		<NodeViewContent
			class="editor-aside-layout"
			data-type="aside-layout"
			data-side={side}
			data-ratio={ratio}
			style="--aside-grid-columns: {gridColumns}"
		/>
	</BlockConfigChrome>
</NodeViewWrapper>
