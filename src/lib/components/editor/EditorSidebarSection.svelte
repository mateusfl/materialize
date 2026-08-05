<script lang="ts">
	import type { Snippet } from "svelte";
	import { Separator } from "$lib/components/ui/separator";

	type Props = {
		title: string;
		children: Snippet;
	};

	let { title, children }: Props = $props();
</script>

<section class="group/section px-4 py-4">
	<h2 class="mb-3 text-xs font-semibold text-muted-foreground">
		{title}
	</h2>
	<div class="flex flex-col gap-3">
		{@render children()}
	</div>
	<Separator class="mt-4 group-last/section:hidden" />
</section>
