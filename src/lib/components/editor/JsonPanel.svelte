<script lang="ts">
	import type { JSONContent } from '@tiptap/core';
	import { onDestroy } from 'svelte';
	import Check from '@lucide/svelte/icons/check';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Copy from '@lucide/svelte/icons/copy';
	import Download from '@lucide/svelte/icons/download';
	import FileUp from '@lucide/svelte/icons/file-up';
	import Upload from '@lucide/svelte/icons/upload';
	import { Button } from '$lib/components/ui/button';
	import * as Drawer from '$lib/components/ui/drawer';
	import { Label } from '$lib/components/ui/label';
	import { ScrollArea } from '$lib/components/ui/scroll-area';
	import {
		DOCUMENT_EXAMPLES,
		type DocumentExample,
	} from '$lib/editor/examples/catalog';
	import { parseDocumentJson } from '$lib/editor/utils/parseDocumentJson';
	import { cn } from '$lib/utils';

	type Props = {
		open?: boolean;
		json: string;
		onImport: (doc: JSONContent) => boolean | void;
	};

	let { open = $bindable(false), json, onImport }: Props = $props();

	let copied = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;
	let importText = $state('');
	let importError = $state<string | null>(null);
	let importOk = $state(false);
	let importOkTimeout: ReturnType<typeof setTimeout> | undefined;
	let dragging = $state(false);
	let dropFileName = $state<string | null>(null);
	let loadingExampleId = $state<string | null>(null);

	const hasJson = $derived(Boolean(json));
	const canImport = $derived(importText.trim().length > 0);

	async function copyJson() {
		if (!json) return;
		try {
			await navigator.clipboard.writeText(json);
			copied = true;
			clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => {
				copied = false;
			}, 2000);
		} catch (err) {
			console.warn('Failed to copy JSON', err);
		}
	}

	function downloadJson() {
		if (!json) return;
		const blob = new Blob([json], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'materialize-document.json';
		a.click();
		URL.revokeObjectURL(url);
	}

	function clearImportFeedback() {
		importError = null;
		importOk = false;
		clearTimeout(importOkTimeout);
	}

	async function applyFile(file: File | undefined) {
		if (!file) return;
		clearImportFeedback();
		dropFileName = file.name;
		try {
			importText = await file.text();
		} catch {
			importError = 'Não foi possível ler o arquivo.';
			dropFileName = null;
		}
	}

	function onFileInputChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		void applyFile(file);
		input.value = '';
	}

	function onDrop(e: DragEvent) {
		e.preventDefault();
		dragging = false;
		const file = e.dataTransfer?.files?.[0];
		void applyFile(file);
	}

	function importJson(raw = importText) {
		clearImportFeedback();
		const result = parseDocumentJson(raw);
		if (!result.ok) {
			importError = result.error;
			return;
		}

		try {
			const applied = onImport(result.doc);
			if (applied === false) {
				importError = 'O editor rejeitou o documento (schema incompatível).';
				return;
			}
			importText = JSON.stringify(result.doc, null, 2);
			importOk = true;
			importOkTimeout = setTimeout(() => {
				importOk = false;
			}, 2000);
		} catch (err) {
			console.warn('Failed to import JSON', err);
			importError =
				err instanceof Error
					? err.message
					: 'Falha ao aplicar o JSON no editor.';
		}
	}

	async function loadExample(example: DocumentExample) {
		clearImportFeedback();
		loadingExampleId = example.id;
		dropFileName = null;
		try {
			const res = await fetch(example.href);
			if (!res.ok) {
				importError = `Não foi possível carregar o exemplo (${res.status}).`;
				return;
			}
			const text = await res.text();
			importText = text;
			importJson(text);
		} catch (err) {
			console.warn('Failed to load example', err);
			importError = 'Falha ao baixar o exemplo.';
		} finally {
			loadingExampleId = null;
		}
	}

	onDestroy(() => {
		clearTimeout(copyTimeout);
		clearTimeout(importOkTimeout);
	});
</script>

<Drawer.Root direction="right" bind:open shouldScaleBackground={false}>
	<Drawer.Content
		class="h-full data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md"
		aria-label="JSON do documento"
	>
		<Drawer.Header class="text-start">
			<Drawer.Title>JSON do documento</Drawer.Title>
			<Drawer.Description>
				Importe um documento TipTap ou exporte a prévia atual do editor.
			</Drawer.Description>
		</Drawer.Header>
		<div class="flex min-h-0 flex-1 flex-col overflow-hidden" data-vaul-no-drag>
			<div class="flex shrink-0 flex-col gap-3 px-4 pb-3">
				<section class="flex flex-col gap-2" aria-labelledby="json-import-heading">
					<p
						id="json-import-heading"
						class="text-[10px] font-bold tracking-[0.07em] text-muted-foreground uppercase"
					>
						Importar
					</p>

					<!-- shadcn-svelte não tem FileDropZone oficial; dropzone local -->
					<label
						class={cn(
							'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-3 py-5 text-center transition-colors',
							dragging
								? 'border-foreground bg-muted/60'
								: 'border-border bg-muted/30 hover:bg-muted/50',
						)}
						ondragenter={(e) => {
							e.preventDefault();
							dragging = true;
						}}
						ondragover={(e) => {
							e.preventDefault();
							dragging = true;
						}}
						ondragleave={() => {
							dragging = false;
						}}
						ondrop={onDrop}
					>
						<input
							type="file"
							accept="application/json,.json"
							class="sr-only"
							onchange={onFileInputChange}
						/>
						<Upload class="text-muted-foreground size-5" aria-hidden="true" />
						{#if dropFileName}
							<p class="text-foreground text-xs font-medium">{dropFileName}</p>
							<p class="text-muted-foreground text-[11px]">
								Solte outro arquivo ou clique para trocar
							</p>
						{:else}
							<p class="text-foreground text-xs font-medium">
								Solte um .json aqui ou clique para escolher
							</p>
							<p class="text-muted-foreground text-[11px]">
								O conteúdo preenche a área de texto abaixo
							</p>
						{/if}
					</label>

					<div class="flex flex-col gap-1.5">
						<Label for="json-import-text" class="text-xs font-medium">
							JSON (texto)
						</Label>
						<textarea
							id="json-import-text"
							bind:value={importText}
							rows={8}
							spellcheck="false"
							placeholder={'{\n  "type": "doc",\n  "content": [ … ]\n}'}
							class="border-input bg-transparent placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 w-full min-w-0 resize-y rounded-md border px-2.5 py-2 font-mono text-[11px] leading-snug shadow-xs outline-none focus-visible:ring-3"
							oninput={() => {
								clearImportFeedback();
							}}
						></textarea>
					</div>

					{#if importError}
						<p class="text-destructive text-[11px]" role="alert">{importError}</p>
					{:else if importOk}
						<p class="text-[11px] text-green-700" role="status">
							Documento importado no editor.
						</p>
					{/if}

					<Button
						type="button"
						size="sm"
						disabled={!canImport}
						aria-label="Importar JSON no editor"
						onclick={() => importJson()}
					>
						{#if importOk}
							<Check class="size-3.5" />
							Importado
						{:else}
							<FileUp class="size-3.5" />
							Importar JSON
						{/if}
					</Button>

					<div class="flex flex-col gap-1.5">
						<p class="text-muted-foreground text-[11px]">Exemplos prontos</p>
						<div class="flex flex-col gap-1.5">
							{#each DOCUMENT_EXAMPLES as example (example.id)}
								<Button
									type="button"
									variant="outline"
									size="sm"
									class="justify-start"
									disabled={loadingExampleId !== null}
									aria-label="Carregar exemplo: {example.label}"
									onclick={() => loadExample(example)}
								>
									<BookOpen class="size-3.5 shrink-0" />
									{#if loadingExampleId === example.id}
										Carregando…
									{:else}
										{example.label}
									{/if}
								</Button>
							{/each}
						</div>
					</div>
				</section>

				<div class="border-border border-t pt-3">
					<p
						class="mb-2 text-[10px] font-bold tracking-[0.07em] text-muted-foreground uppercase"
					>
						Exportar
					</p>
					<div class="flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							disabled={!hasJson}
							aria-label={copied ? 'JSON copiado' : 'Copiar JSON'}
							onclick={copyJson}
						>
							{#if copied}
								<Check class="size-3.5" />
								Copiado
							{:else}
								<Copy class="size-3.5" />
								Copiar
							{/if}
						</Button>
						<Button
							variant="outline"
							size="sm"
							disabled={!hasJson}
							aria-label="Baixar JSON"
							onclick={downloadJson}
						>
							<Download class="size-3.5" />
							Baixar
						</Button>
					</div>
				</div>
			</div>

			<div class="min-h-0 flex-1 overflow-hidden px-4 pb-4">
				<p
					class="text-muted-foreground mb-1.5 text-[10px] font-bold tracking-[0.07em] uppercase"
				>
					Prévia atual
				</p>
				<ScrollArea class="h-full">
					<pre
						class="bg-muted/50 text-foreground rounded-md border border-border p-3 text-[11px] leading-snug break-all whitespace-pre-wrap select-text"
					><code>{json}</code></pre>
				</ScrollArea>
			</div>
		</div>
	</Drawer.Content>
</Drawer.Root>
