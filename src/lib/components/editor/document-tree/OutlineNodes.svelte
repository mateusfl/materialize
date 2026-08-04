<script lang="ts">
	import Eye from "@lucide/svelte/icons/eye";
	import type { OutlineNode } from "$lib/editor/outline";
	import OutlineNodes from "./OutlineNodes.svelte";
	import TreeBranch from "./TreeBranch.svelte";
	import TreeLeaf from "./TreeLeaf.svelte";

	type Props = {
		nodes: OutlineNode[];
		depth?: number;
		onNavigatePage?: (pagePos: number) => void;
	};

	let { nodes, depth = 0, onNavigatePage }: Props = $props();
</script>

{#each nodes as node (node.id)}
	{#if node.kind === "leaf"}
		<TreeLeaf label={node.label} {depth} />
	{:else}
		<TreeBranch
			label={node.label}
			defaultOpen={node.kind === "page"}
			emphasized={node.kind === "page"}
			{depth}
		>
			{#snippet actions()}
				{#if node.kind === "page" && onNavigatePage}
					<button
						type="button"
						class="text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent-foreground/10 inline-flex size-6 items-center justify-center rounded-sm"
						aria-label="Ir para {node.label}"
						title="Ir para {node.label}"
						onclick={(e) => {
							e.stopPropagation();
							onNavigatePage(node.pos);
						}}
					>
						<Eye class="size-3.5" aria-hidden="true" />
					</button>
				{/if}
			{/snippet}
			{#if node.children?.length}
				<OutlineNodes
					nodes={node.children}
					depth={depth + 1}
					{onNavigatePage}
				/>
			{/if}
		</TreeBranch>
	{/if}
{/each}
