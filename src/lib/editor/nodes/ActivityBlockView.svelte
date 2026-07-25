<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import type { ActivityItem } from '../types';

	let { node, updateAttributes }: NodeViewProps = $props();

	const items = $derived((node.attrs.items as ActivityItem[]) ?? []);
	const title = $derived((node.attrs.title as string) ?? '');

	const actionBtn =
		'rounded border border-indigo-200 bg-white px-1.5 py-0.5 text-xs disabled:cursor-not-allowed disabled:opacity-40';

	function updateItems(next: ActivityItem[]) {
		updateAttributes({ items: next });
	}

	function addItem() {
		updateItems([
			...items,
			{
				id: crypto.randomUUID(),
				type: 'open',
				label: '',
				lines: 2,
			},
		]);
	}

	function removeItem(id: string) {
		updateItems(items.filter((item) => item.id !== id));
	}

	function updateItemLabel(id: string, label: string) {
		updateItems(
			items.map((item) => (item.id === id ? { ...item, label } : item)),
		);
	}

	function moveItem(id: string, direction: -1 | 1) {
		const index = items.findIndex((item) => item.id === id);
		const target = index + direction;
		if (index < 0 || target < 0 || target >= items.length) return;
		const next = [...items];
		const [moved] = next.splice(index, 1);
		next.splice(target, 0, moved);
		updateItems(next);
	}
</script>

<NodeViewWrapper>
	<section
		class="my-4 min-w-0 rounded-lg border-2 border-indigo-500 bg-indigo-50 p-4"
		data-type="activity-block"
	>
		<div class="mb-2" contenteditable="false">
			<input
				class="w-full border-none bg-transparent text-base font-bold text-indigo-950 outline-none"
				type="text"
				value={title}
				placeholder="Título da atividade"
				oninput={(e) =>
					updateAttributes({
						title: (e.currentTarget as HTMLInputElement).value,
					})}
			/>
		</div>

		<div class="mb-3 pl-2 [&_p]:my-1">
			<NodeViewContent />
		</div>

		<ol class="m-0 flex list-none flex-col gap-3 p-0" contenteditable="false">
			{#each items as item, index (item.id)}
				<li class="min-w-0">
					<div class="flex min-w-0 flex-wrap items-center gap-2">
						<span class="shrink-0 font-semibold text-indigo-700"
							>{index + 1}.</span
						>
						<input
							class="min-w-[10rem] flex-1 basis-[10rem] rounded border border-indigo-200 bg-white px-2 py-1 text-sm"
							type="text"
							value={item.label}
							placeholder="Enunciado do item"
							oninput={(e) =>
								updateItemLabel(
									item.id,
									(e.currentTarget as HTMLInputElement).value,
								)}
						/>
						<div class="flex shrink-0 gap-1">
							<button
								type="button"
								class={actionBtn}
								title="Mover para cima"
								disabled={index === 0}
								onclick={() => moveItem(item.id, -1)}>↑</button
							>
							<button
								type="button"
								class={actionBtn}
								title="Mover para baixo"
								disabled={index === items.length - 1}
								onclick={() => moveItem(item.id, 1)}>↓</button
							>
							<button
								type="button"
								class={actionBtn}
								title="Remover item"
								onclick={() => removeItem(item.id)}>×</button
							>
						</div>
					</div>
					<div
						class="mt-1.5 ml-0 rounded border border-dashed border-indigo-300 bg-white sm:ml-6"
						style:min-height="{item.lines * 1.5}rem"
						aria-label="Área de resposta"
					></div>
				</li>
			{/each}
		</ol>

		<button
			class="mt-3 cursor-pointer rounded border border-dashed border-indigo-500 bg-white px-3 py-1.5 text-sm text-indigo-700"
			type="button"
			contenteditable="false"
			onclick={addItem}
		>
			+ Adicionar item
		</button>
	</section>
</NodeViewWrapper>
