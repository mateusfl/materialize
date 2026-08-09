<script lang="ts">
	import { chapterIndex } from "$lib/docs/chapters";
	import { CHAPTER_CONTENT } from "$lib/docs/registry";

	let { data } = $props();

	const Chapter = $derived(CHAPTER_CONTENT[data.slug]);
	const chapterNum = $derived(String(chapterIndex(data.slug) + 1).padStart(2, "0"));
</script>

<svelte:head>
	<title>{data.chapter.title} — Manual Materialize</title>
</svelte:head>

<header class="mb-8 border-b border-border pb-6">
	<p class="mb-2 text-sm font-medium text-muted-foreground">Capítulo {chapterNum}</p>
	<h1 class="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
		{data.chapter.title}
	</h1>
	<p class="mt-3 text-base leading-relaxed text-muted-foreground">{data.chapter.blurb}</p>
</header>

{#if Chapter}
	<Chapter />
{/if}

<footer class="mt-12 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:justify-between">
	{#if data.prev}
		<a
			href="/docs/{data.prev.slug}"
			class="group flex flex-col gap-0.5 text-sm transition-colors"
		>
			<span class="text-muted-foreground">← Anterior</span>
			<span class="font-medium text-foreground group-hover:text-primary">
				{data.prev.title}
			</span>
		</a>
	{:else}
		<span></span>
	{/if}

	{#if data.next}
		<a
			href="/docs/{data.next.slug}"
			class="group flex flex-col gap-0.5 text-sm text-right transition-colors sm:items-end"
		>
			<span class="text-muted-foreground">Próximo →</span>
			<span class="font-medium text-foreground group-hover:text-primary">
				{data.next.title}
			</span>
		</a>
	{/if}
</footer>
