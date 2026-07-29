<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import type { ActivityItem } from '$lib/editor/types';

	type Props = {
		items: ActivityItem[];
	};

	let { items = $bindable() }: Props = $props();

	function addItem() {
		items = [
			...items,
			{
				id: crypto.randomUUID(),
				type: 'open',
				label: '',
				lines: 2,
			},
		];
	}

	function removeItem(id: string) {
		items = items.filter((item) => item.id !== id);
	}

	function updateItemLabel(id: string, label: string) {
		items = items.map((item) => (item.id === id ? { ...item, label } : item));
	}

	function moveItem(id: string, direction: -1 | 1) {
		const index = items.findIndex((item) => item.id === id);
		const target = index + direction;
		if (index < 0 || target < 0 || target >= items.length) return;
		const next = [...items];
		const [moved] = next.splice(index, 1);
		next.splice(target, 0, moved);
		items = next;
	}
</script>

<div class="flex flex-col gap-2">
	<Label class="text-xs text-stone-500">Itens abertos</Label>
	<ol class="m-0 flex list-none flex-col gap-2 p-0">
		{#each items as item, index (item.id)}
			<li class="flex min-w-0 flex-wrap items-center gap-2">
				<span class="shrink-0 text-sm font-semibold text-stone-600">{index + 1}.</span>
				<Input
					class="min-w-[10rem] flex-1 basis-[10rem]"
					type="text"
					value={item.label}
					placeholder="Enunciado do item"
					oninput={(e) =>
						updateItemLabel(item.id, (e.currentTarget as HTMLInputElement).value)}
				/>
				<div class="flex shrink-0 gap-1">
					<Button
						variant="outline"
						size="icon-sm"
						type="button"
						title="Mover para cima"
						disabled={index === 0}
						onclick={() => moveItem(item.id, -1)}>↑</Button
					>
					<Button
						variant="outline"
						size="icon-sm"
						type="button"
						title="Mover para baixo"
						disabled={index === items.length - 1}
						onclick={() => moveItem(item.id, 1)}>↓</Button
					>
					<Button
						variant="outline"
						size="icon-sm"
						type="button"
						title="Remover item"
						onclick={() => removeItem(item.id)}>×</Button
					>
				</div>
			</li>
		{/each}
	</ol>
	<Button variant="outline" class="w-full border-dashed" type="button" onclick={addItem}>
		+ Adicionar item
	</Button>
</div>
