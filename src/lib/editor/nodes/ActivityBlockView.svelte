<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import ActivityItemsEditor from '$lib/components/editor/ActivityItemsEditor.svelte';
	import BlockConfigChrome from '$lib/components/editor/BlockConfigChrome.svelte';
	import { BLOCK_CONFIG_SCHEMAS } from '$lib/editor/blockConfig';
	import type { ActivityItem } from '../types';

	let { node, updateAttributes }: NodeViewProps = $props();

	const schema = BLOCK_CONFIG_SCHEMAS.activityBlock;

	const items = $derived((node.attrs.items as ActivityItem[]) ?? []);
	const title = $derived((node.attrs.title as string) ?? '');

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
		nodeAttrs={{ title }}
		title={schema.title}
		description={schema.description}
		onOpenChange={handleOpenChange}
		onSave={handleSave}
	>
		{#snippet form()}
			<ActivityItemsEditor bind:items={draftItems} />
		{/snippet}

		<section
			class="my-4 min-w-0 rounded-lg border-2 border-indigo-500 bg-indigo-50 p-4"
			data-type="activity-block"
		>
			<div class="mb-2" contenteditable="false">
				<p class="text-base font-bold text-indigo-950">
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
							<span class="shrink-0 font-semibold text-indigo-700">{index + 1}.</span>
							<span class="min-w-0 text-sm text-indigo-950">
								{item.label || 'Item aberto'}
							</span>
						</div>
						<div
							class="mt-1.5 ml-0 rounded border border-dashed border-indigo-300 bg-white sm:ml-6"
							style:min-height="{item.lines * 1.5}rem"
							aria-label="Área de resposta"
						></div>
					</li>
				{/each}
			</ol>
		</section>
	</BlockConfigChrome>
</NodeViewWrapper>
