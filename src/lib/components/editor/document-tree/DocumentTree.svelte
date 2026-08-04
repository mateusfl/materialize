<script lang="ts">
	import type { Snippet } from "svelte";

	type Props = {
		children: Snippet;
		label?: string;
	};

	let { children, label = "Estrutura do documento" }: Props = $props();
</script>

<div class="document-tree min-w-0" role="tree" aria-label={label}>
	{@render children()}
</div>
