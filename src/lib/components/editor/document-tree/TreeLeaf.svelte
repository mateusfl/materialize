<script lang="ts">
	type Props = {
		label: string;
		depth?: number;
	};

	let { label, depth = 0 }: Props = $props();

	const pad = $derived(Math.min(depth, 6) * 12 + 24);
</script>

<div
	class="tree-leaf hover:bg-sidebar-accent flex min-h-7 min-w-0 items-center rounded-md pe-2"
	style="padding-left: {pad}px"
	role="treeitem"
	aria-selected="false"
>
	<span
		class="text-muted-foreground min-w-0 flex-1 truncate py-1 text-sm"
		title={label}
	>
		{label}
	</span>
</div>
