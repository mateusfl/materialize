<script lang="ts">
	type Props = {
		label: string;
		depth?: number;
		/** Tree selection state; omit until a parent wires real selection. */
		selected?: boolean;
	};

	let { label, depth = 0, selected = false }: Props = $props();

	const pad = $derived(Math.min(depth, 6) * 12 + 36);
</script>

<div
	class="tree-leaf hover:bg-sidebar-accent flex min-h-9 min-w-0 items-center rounded-md pe-2"
	style="padding-left: {pad}px"
	role="treeitem"
	aria-selected={selected}
>
	<span
		class="text-muted-foreground min-w-0 flex-1 truncate py-1 text-sm"
		title={label}
	>
		{label}
	</span>
</div>
