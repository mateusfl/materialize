<script lang="ts">
	import { onDestroy } from "svelte";
	import AlertCircle from "@lucide/svelte/icons/alert-circle";
	import LoaderCircle from "@lucide/svelte/icons/loader-circle";
	import { compileToIr, CompileIrError } from "$lib/ir";
	import type { IrDiagnostic, IrDocument } from "$lib/ir/types";
	import {
		ProofRenderError,
		renderProofPages,
	} from "$lib/export";
	import {
		A4_PREVIEW_HEIGHT_PX,
		A4_PREVIEW_WIDTH_PX,
	} from "$lib/editor/types";

	type ProofStatus = "idle" | "updating" | "stale" | "error" | "ready";

	type ProofPageView = {
		pageId: string;
		url: string;
	};

	type Props = {
		open?: boolean;
		revision: number;
		getJson: () => unknown;
		class?: string;
	};

	let {
		open = $bindable(false),
		revision,
		getJson,
		class: className,
	}: Props = $props();

	let status = $state<ProofStatus>("idle");
	let errorMessage = $state<string | null>(null);
	let overflowDiagnostics = $state<IrDiagnostic[]>([]);
	let proofPages = $state<ProofPageView[]>([]);

	let debounceTimer: ReturnType<typeof setTimeout> | undefined;
	let pipelineRun = 0;

	function revokeProofUrls() {
		for (const page of proofPages) {
			URL.revokeObjectURL(page.url);
		}
		proofPages = [];
	}

	function collectDiagnostics(ir: IrDocument): IrDiagnostic[] {
		const all: IrDiagnostic[] = [...(ir.diagnostics ?? [])];
		for (const page of ir.pages) {
			if (page.diagnostics?.length) {
				all.push(...page.diagnostics);
			}
		}
		return all;
	}

	function formatCompileError(err: CompileIrError): string {
		return `O nó TipTap "${err.nodeType}" não é suportado na prova/PDF nesta versão. Remova ou substitua esse bloco para continuar.`;
	}

	function formatRenderError(err: ProofRenderError): string {
		if (err.code === "image") {
			return `Imagem não disponível para a prova: ${err.message}`;
		}
		if (err.code === "wasm") {
			return `Falha no diagramador ao gerar a prova: ${err.message}`;
		}
		return err.message;
	}

	async function runPipeline() {
		const myRun = ++pipelineRun;
		status = "updating";
		errorMessage = null;

		try {
			const ir = compileToIr(getJson() as Parameters<typeof compileToIr>[0]);
			const diagnostics = collectDiagnostics(ir);
			const rendered = await renderProofPages(ir);
			if (myRun !== pipelineRun) return;

			revokeProofUrls();
			proofPages = rendered.map((page) => ({
				pageId: page.pageId,
				url: URL.createObjectURL(
					new Blob([new Uint8Array(page.bytes)], { type: "application/pdf" }),
				),
			}));
			overflowDiagnostics = diagnostics;
			status = "ready";
		} catch (cause) {
			if (myRun !== pipelineRun) return;
			revokeProofUrls();
			overflowDiagnostics = [];
			if (cause instanceof CompileIrError) {
				errorMessage = formatCompileError(cause);
			} else if (cause instanceof ProofRenderError) {
				errorMessage = formatRenderError(cause);
			} else {
				errorMessage =
					cause instanceof Error
						? cause.message
						: "Falha ao atualizar a prova.";
			}
			status = "error";
		}
	}

	function scheduleUpdate() {
		if (!open) return;

		if (status === "ready" || status === "error") {
			status = "stale";
		} else if (status === "idle") {
			status = "updating";
		}

		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => {
			void runPipeline();
		}, 400);
	}

	$effect(() => {
		if (!open) {
			clearTimeout(debounceTimer);
			status = "idle";
			return;
		}

		void revision;
		scheduleUpdate();

		return () => {
			clearTimeout(debounceTimer);
		};
	});

	onDestroy(() => {
		clearTimeout(debounceTimer);
		revokeProofUrls();
	});

	const statusLabel = $derived.by(() => {
		switch (status) {
			case "updating":
				return "Atualizando prova…";
			case "stale":
				return "Edição alterada — atualizando em breve";
			case "error":
				return "Prova indisponível";
			case "ready":
				return overflowDiagnostics.length > 0
					? "Prova com avisos"
					: "Prova atualizada";
			default:
				return "";
		}
	});
</script>

<section
	class="flex min-h-0 min-w-0 flex-1 flex-col bg-canvas {className ?? ''}"
	data-testid="proof-panel"
	aria-hidden={!open}
>
	<div
		class="bg-background/95 sticky top-[var(--editor-chrome-height)] z-20 border-b border-border backdrop-blur-md"
	>
		<div class="flex items-center justify-between gap-3 px-4 py-2">
			<div>
				<h2 class="font-heading text-sm font-semibold tracking-tight text-foreground">
					Prova
				</h2>
				{#if statusLabel}
					<p class="text-xs text-muted-foreground" role="status">{statusLabel}</p>
				{/if}
			</div>
			{#if status === "updating" || status === "stale"}
				<LoaderCircle
					class="size-4 shrink-0 animate-spin text-muted-foreground"
					aria-hidden="true"
				/>
			{/if}
		</div>
	</div>

	<div class="min-h-0 flex-1 overflow-y-auto overflow-x-auto px-4 py-6">
		{#if status === "error" && errorMessage}
			<div
				class="border-destructive/40 bg-destructive/5 text-destructive mx-auto mb-4 flex max-w-prose gap-2 rounded-md border p-3 text-sm"
				role="alert"
				data-testid="proof-error"
			>
				<AlertCircle class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
				<p>{errorMessage}</p>
			</div>
		{/if}

		{#if overflowDiagnostics.length > 0}
			<div
				class="border-amber-500/40 bg-amber-500/10 mx-auto mb-4 max-w-prose rounded-md border p-3 text-sm text-amber-950 dark:text-amber-100"
				role="status"
				data-testid="proof-overflow"
			>
				<p class="mb-2 font-medium">Avisos de overflow e diagramação</p>
				<ul class="space-y-1 text-xs leading-relaxed">
					{#each overflowDiagnostics as diagnostic, index (diagnostic.code + diagnostic.message + index)}
						<li>
							<span class="font-medium uppercase">{diagnostic.level}</span>
							({diagnostic.code}): {diagnostic.message}
							{#if diagnostic.targetId}
								<span class="text-muted-foreground"> — {diagnostic.targetId}</span>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if proofPages.length > 0}
			<div class="flex flex-col items-center">
				{#each proofPages as page (page.pageId)}
					<div
						class="relative mx-auto mb-6 max-w-full"
						style="width: {A4_PREVIEW_WIDTH_PX}px; height: {A4_PREVIEW_HEIGHT_PX}px;"
						data-testid="proof-page"
						data-page-id={page.pageId}
					>
						<object
							data={page.url}
							type="application/pdf"
							title="Prova — {page.pageId}"
							class="size-full bg-white shadow-[0_8px_30px_rgb(0_0_0_/0.12)] ring-1 ring-stone-300"
						>
							<p class="p-4 text-sm text-muted-foreground">
								Não foi possível exibir o PDF embutido. Use Exportar PDF para baixar o
								arquivo.
							</p>
						</object>
					</div>
				{/each}
			</div>
		{:else if status === "updating"}
			<p class="text-center text-sm text-muted-foreground" role="status">
				Gerando folhas de prova…
			</p>
		{:else if status === "idle"}
			<p class="text-center text-sm text-muted-foreground">
				Abra a prova para visualizar as folhas A4.
			</p>
		{/if}
	</div>
</section>
