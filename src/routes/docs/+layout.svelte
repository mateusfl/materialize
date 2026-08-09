<script lang="ts">
	import { page } from "$app/state";
	import { DOC_CHAPTERS } from "$lib/docs/chapters";
	import { Button } from "$lib/components/ui/button";
	import Menu from "@lucide/svelte/icons/menu";
	import X from "@lucide/svelte/icons/x";

	let { children } = $props();
	let sidebarOpen = $state(false);

	function closeSidebar() {
		sidebarOpen = false;
	}

	function isActive(slug: string): boolean {
		return page.url.pathname === `/docs/${slug}`;
	}
</script>

<div class="flex h-svh flex-col bg-background text-foreground md:flex-row">
	<!-- Mobile top bar -->
	<header
		class="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3 md:hidden"
	>
		<Button
			variant="ghost"
			size="icon-sm"
			aria-label={sidebarOpen ? "Fechar menu" : "Abrir menu"}
			onclick={() => (sidebarOpen = !sidebarOpen)}
		>
			{#if sidebarOpen}
				<X class="size-4" />
			{:else}
				<Menu class="size-4" />
			{/if}
		</Button>
		<div class="min-w-0">
			<p class="font-heading text-sm font-semibold tracking-tight">Materialize</p>
			<p class="text-xs text-muted-foreground">Manual</p>
		</div>
	</header>

	<!-- Mobile backdrop -->
	{#if sidebarOpen}
		<button
			type="button"
			class="fixed inset-0 z-40 bg-foreground/20 md:hidden"
			aria-label="Fechar menu"
			onclick={closeSidebar}
		></button>
	{/if}

	<!-- Sidebar -->
	<aside
		class="fixed inset-y-0 left-0 z-50 flex w-[260px] shrink-0 flex-col border-r border-border bg-background transition-transform duration-200 ease-out md:static md:z-auto md:translate-x-0 {sidebarOpen
			? 'translate-x-0'
			: '-translate-x-full'}"
	>
		<div class="flex flex-col gap-1 border-b border-border px-5 py-5">
			<a href="/docs" class="group inline-flex flex-col gap-0.5">
				<span class="font-heading text-sm font-semibold tracking-tight group-hover:text-primary">
					Materialize
				</span>
				<span class="text-xs font-medium text-muted-foreground">Manual</span>
			</a>
		</div>

		<div class="px-4 py-3">
			<a
				href="/"
				class="text-sm text-muted-foreground transition-colors hover:text-foreground"
			>
				← Editor
			</a>
		</div>

		<nav class="flex-1 overflow-y-auto px-3 pb-6" aria-label="Capítulos do manual">
			<ul class="flex flex-col gap-0.5">
				<li>
					<a
						href="/docs"
						class="flex items-start gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors {page.url.pathname ===
						'/docs'
							? 'border-l-2 border-primary bg-muted font-medium text-foreground'
							: 'border-l-2 border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground'}"
						onclick={closeSidebar}
					>
						<span class="leading-snug">Início</span>
					</a>
				</li>
				{#each DOC_CHAPTERS as chapter, i (chapter.slug)}
					<li>
						<a
							href="/docs/{chapter.slug}"
							class="flex items-start gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors {isActive(
								chapter.slug,
							)
								? 'border-l-2 border-primary bg-muted font-medium text-foreground'
								: 'border-l-2 border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground'}"
							onclick={closeSidebar}
						>
							<span class="shrink-0 tabular-nums text-xs text-muted-foreground">
								{String(i + 1).padStart(2, "0")}
							</span>
							<span class="leading-snug">{chapter.title}</span>
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</aside>

	<!-- Main content -->
	<main class="min-h-0 flex-1 overflow-y-auto">
		<div class="mx-auto max-w-[42rem] px-6 py-8 md:px-10 md:py-12">
			{@render children()}
		</div>
	</main>
</div>
