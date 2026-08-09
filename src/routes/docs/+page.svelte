<script lang="ts">
	import { DOC_CHAPTERS } from "$lib/docs/chapters";
</script>

<svelte:head>
	<title>Manual — Materialize</title>
</svelte:head>

<header class="mb-10 border-b border-border pb-8">
	<p class="mb-2 text-sm font-medium text-muted-foreground">Manual técnico</p>
	<h1 class="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
		Como o Materialize funciona
	</h1>
	<p class="mt-4 text-base leading-relaxed text-muted-foreground">
		Este manual descreve a arquitetura do editor para quem ainda não conhece o
		repositório: o modelo de documento TipTap, a bancada Svelte, os modos de
		página, os blocos pedagógicos e a ponte com o motor de PDF.
	</p>
</header>

<aside
	class="mb-10 rounded-md border border-border bg-muted/50 px-4 py-4 text-sm leading-relaxed text-foreground"
	role="note"
>
	<p class="font-medium text-foreground">Exportação PDF em construção</p>
	<p class="mt-2 text-muted-foreground">
		A integração com o <strong class="font-medium text-foreground">diagramador</strong>
		(motor tipográfico em WebAssembly, usado para gerar o PDF) ainda está em
		construção. O caminho experimental no editor cobre páginas em modo flow com
		suporte parcial a blocos; páginas freeform e parte do cromo visual ainda
		não entram no PDF. O capítulo
		<a href="/docs/exportacao-pdf" class="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
			>Exportação PDF</a
		>
		detalha o estado atual dessa ponte.
	</p>
</aside>

<section class="docs-prose">
	<h2>Capítulos</h2>
	<p>
		A leitura sugerida segue a ordem abaixo. Cada capítulo pode ser aberto
		diretamente pela sidebar à esquerda.
	</p>
	<ol class="not-prose mt-6 flex list-none flex-col gap-3 pl-0">
		{#each DOC_CHAPTERS as chapter, i (chapter.slug)}
			<li>
				<a
					href="/docs/{chapter.slug}"
					class="group flex gap-3 rounded-md border border-transparent px-3 py-3 transition-colors hover:border-border hover:bg-muted/60"
				>
					<span class="shrink-0 tabular-nums text-sm text-muted-foreground">
						{String(i + 1).padStart(2, "0")}
					</span>
					<span class="min-w-0">
						<span
							class="block font-heading text-base font-semibold tracking-tight text-foreground group-hover:text-primary"
						>
							{chapter.title}
						</span>
						<span class="mt-1 block text-sm leading-relaxed text-muted-foreground">
							{chapter.blurb}
						</span>
					</span>
				</a>
			</li>
		{/each}
	</ol>
</section>
