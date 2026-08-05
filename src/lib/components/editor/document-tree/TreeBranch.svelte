<script lang="ts">
	import ChevronRight from "@lucide/svelte/icons/chevron-right";
	import type { Snippet } from "svelte";
	import { untrack } from "svelte";
	import { cn } from "$lib/utils";

	type Props = {
		label: string;
		/** Initial expand state (pages start open; containers start closed). */
		defaultOpen?: boolean;
		/** Heavier label weight (e.g. page nodes). */
		emphasized?: boolean;
		depth?: number;
		/** Tree selection state; omit until a parent wires real selection. */
		selected?: boolean;
		/** Optional trailing controls (e.g. navigate-to-page). */
		actions?: Snippet;
		children: Snippet;
	};

	let {
		label,
		defaultOpen = false,
		emphasized = false,
		depth = 0,
		selected = false,
		actions,
		children,
	}: Props = $props();

	// Capture initial expand once; user toggles own state after mount.
	let open = $state(untrack(() => defaultOpen));
	const pad = $derived(Math.min(depth, 6) * 12);
</script>

<div
	class="tree-branch min-w-0"
	role="treeitem"
	aria-expanded={open}
	aria-selected={selected}
>
	<div
		class="group/branch hover:bg-sidebar-accent flex min-h-9 items-center gap-0.5 rounded-md pe-1"
		style="padding-left: {pad}px"
	>
		<button
			type="button"
			class="text-muted-foreground hover:text-sidebar-foreground flex size-9 shrink-0 items-center justify-center rounded-sm"
			aria-label={open ? `Recolher ${label}` : `Expandir ${label}`}
			onclick={() => (open = !open)}
		>
			<ChevronRight
				class={cn(
					"size-4 transition-transform motion-reduce:transition-none",
					open && "rotate-90",
				)}
			/>
		</button>
		<span
			class={cn(
				"text-sidebar-foreground min-w-0 flex-1 truncate py-1 text-left text-sm",
				emphasized && "font-medium",
			)}
			title={label}
		>
			{label}
		</span>
		{#if actions}
			<div class="ms-auto flex shrink-0 items-center opacity-70 group-hover/branch:opacity-100">
				{@render actions()}
			</div>
		{/if}
	</div>
	{#if open}
		<div role="group">
			{@render children()}
		</div>
	{/if}
</div>
