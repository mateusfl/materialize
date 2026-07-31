<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import ActivityItemsEditor from '$lib/components/editor/ActivityItemsEditor.svelte';
	import BlockConfigChrome from '$lib/components/editor/BlockConfigChrome.svelte';
	import { BLOCK_CONFIG_SCHEMAS } from '$lib/editor/blockConfig';
	import { mergeBlockClassName } from '$lib/editor/blockStyle';
	import type { ActivityItem } from '../types';

	let { node, updateAttributes }: NodeViewProps = $props();

	const schema = BLOCK_CONFIG_SCHEMAS.activityBlock;

	const items = $derived((node.attrs.items as ActivityItem[]) ?? []);
	const title = $derived((node.attrs.title as string) ?? '');
	const className = $derived((node.attrs.className as string) ?? '');
	const shellClass = $derived(mergeBlockClassName('my-4 min-w-0', className));

	let draftItems = $state<ActivityItem[]>([]);

	function cloneItems(source: ActivityItem[]): ActivityItem[] {
		return source.map((item) => ({ ...item }));
	}

	function handleOpenChange(open: boolean) {
		if (open) {
			draftItems = cloneItems(items);
		}
	}

	function handleSave(attrs?: Record<string, unknown>): boolean {
		if (!attrs) return false;
		updateAttributes({
			...attrs,
			items: cloneItems(draftItems),
		});
		return true;
	}
</script>

<NodeViewWrapper>
	<BlockConfigChrome
		{schema}
		nodeAttrs={{ title, className }}
		title={schema.title}
		description={schema.description}
		onOpenChange={handleOpenChange}
		onSave={handleSave}
	>
		{#snippet form()}
			<ActivityItemsEditor bind:items={draftItems} />
		{/snippet}

		<section class={shellClass} data-type="activity-block">
			<div class="mb-2" contenteditable="false">
				<p class="text-base font-bold text-stone-900">
					{title || 'Atividade'}
				</p>
			</div>

			<div class="mb-3 pl-2 [&_p]:my-1">
				<NodeViewContent />
			</div>

			<ol class="m-0 flex list-none flex-col gap-3 p-0" contenteditable="false">
				{#each items as item, index (item.id)}
					<li class="min-w-0">
						<div class="flex min-w-0 items-baseline gap-2">
							<span class="shrink-0 font-semibold text-stone-700">{index + 1}.</span>
							<span class="min-w-0 text-sm text-stone-900">
								{item.label || 'Item aberto'}
							</span>
						</div>
						<div
							class="mt-1.5 ml-0 rounded border border-dashed border-stone-300 bg-white sm:ml-6"
							style:min-height="{item.lines * 1.5}rem"
							aria-label="Área de resposta"
						></div>
					</li>
				{/each}
			</ol>
		</section>
	</BlockConfigChrome>
</NodeViewWrapper>
