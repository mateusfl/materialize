<script lang="ts">
	import { onDestroy, untrack } from "svelte";
	import AlertCircle from "@lucide/svelte/icons/alert-circle";
	import LoaderCircle from "@lucide/svelte/icons/loader-circle";
	import { compileToIr, CompileIrError } from "$lib/ir";
	import type { IrDiagnostic, IrDocument } from "$lib/ir/types";
	import {
		ProofRenderError,
		renderProofPages,
	} from "$lib/export";
	import ProofPageSheet from "./ProofPageSheet.svelte";

	type ProofStatus = "idle" | "updating" | "stale" | "error" | "ready";

	type ProofPageView = {
		pageId: string;
		bytes: Uint8Array;
		/** Bumps keyed remount only when page set identity must reset (errors). */
		generation: number;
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
	let sheetGeneration = 0;

	let debounceTimer: ReturnType<typeof setTimeout> | undefined;
	let pipelineRun = 0;

	function clearProofPages() {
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

	function commitProofPages(pages: { pageId: string; bytes: Uint8Array }[]) {
		const previousById = new Map(
			proofPages.map((page) => [page.pageId, page] as const),
		);
		proofPages = pages.map(({ pageId, bytes }) => {
			const previous = previousById.get(pageId);
			return {
				pageId,
				bytes,
				generation: previous?.generation ?? sheetGeneration,
			};
		});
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

			commitProofPages(rendered);
			overflowDiagnostics = diagnostics;
			status = "ready";
		} catch (cause) {
			if (myRun !== pipelineRun) return;
			sheetGeneration += 1;
			clearProofPages();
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

	/**
	 * Only `open` + `revision` may invalidate this effect.
	 * Reading/writing `status` here re-ran the effect after every pipeline
	 * completion (ready/error → stale), cleared the debounce timer, and spun forever.
	 */
	$effect(() => {
		if (!open) {
			clearTimeout(debounceTimer);
			untrack(() => {
				status = "idle";
				errorMessage = null;
			});
			return;
		}

		void revision;

		untrack(() => {
			if (status === "ready" || status === "error") {
				status = "stale";
			} else if (status === "idle") {
				status = "updating";
			}
		});

		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => {
			void runPipeline();
		}, 400);

		return () => {
			clearTimeout(debounceTimer);
		};
	});

	onDestroy(() => {
		clearTimeout(debounceTimer);
		clearProofPages();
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
				{#each proofPages as page (page.pageId + ":" + page.generation)}
					<ProofPageSheet pageId={page.pageId} bytes={page.bytes} />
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
