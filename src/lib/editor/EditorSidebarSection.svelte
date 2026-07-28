<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		children: Snippet;
	};

	let { title, children }: Props = $props();
</script>

<section class="border-b border-stone-200/80 px-4 py-4 last:border-b-0">
	<h2
		class="mb-3 text-[10px] font-semibold tracking-wider text-stone-400 uppercase"
	>
		{title}
	</h2>
	<div class="flex flex-col gap-3">
		{@render children()}
	</div>
</section>
