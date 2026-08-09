<script lang="ts">
	import Braces from "@lucide/svelte/icons/braces";
	import FileDown from "@lucide/svelte/icons/file-down";
	import FilePlus from "@lucide/svelte/icons/file-plus";
	import FileText from "@lucide/svelte/icons/file-text";
	import { onDestroy, onMount } from "svelte";
	import { Editor, EditorContent } from "svelte-tiptap";
	import { Button } from "$lib/components/ui/button";
	import * as Sidebar from "$lib/components/ui/sidebar";
	import {
		downloadPdfBytes,
		exportDocumentPdf,
		ExportPdfError,
	} from "$lib/export";
	import { CompileIrError } from "$lib/ir";
	import { createEditorExtensions } from "$lib/editor/createExtensions";
	import { demoContent } from "$lib/editor/demoContent";
	import { A4_PREVIEW_WIDTH_PX, PAGE_ACTIONS_RAIL_PX } from "$lib/editor/types";
	import EditorSidebar from "./EditorSidebar.svelte";
	import JsonPanel from "./JsonPanel.svelte";
	import PageSettingsSidebar from "./PageSettingsSidebar.svelte";
	import ProofPanel from "./ProofPanel.svelte";
	import TextFormattingBubbleMenu from "./TextFormattingBubbleMenu.svelte";

	let editor = $state<Editor | null>(null);
	let editorRevision = $state(0);
	let chromeHeight = $state(0);
	let jsonPanelOpen = $state(false);
	let proofPanelOpen = $state(false);
	let pageSettingsOpen = $state(false);
	let pageSettingsPos = $state(0);
	let exportBusy = $state(false);
	let exportMessage = $state<string | null>(null);
	let exportError = $state(false);

	const canvasMaxWidth = A4_PREVIEW_WIDTH_PX + 48 + PAGE_ACTIONS_RAIL_PX;

	const jsonPreview = $derived.by(() => {
		if (!jsonPanelOpen || !editor) return "";
		void editorRevision;
		return JSON.stringify(editor.getJSON(), null, 2);
	});

	onMount(() => {
		const instance = new Editor({
			extensions: createEditorExtensions(),
			content: demoContent,
			editorProps: {
				attributes: {
					class: "editor-prose mx-auto w-full outline-none",
					style: `max-width: ${canvasMaxWidth}px`,
				},
			},
			onTransaction: ({ editor: ed }) => {
				editorRevision++;
				if (!pageSettingsOpen) return;
				const page = ed.state.doc.nodeAt(pageSettingsPos);
				if (page?.type.name === "page") return;
				pageSettingsOpen = false;
				ed.storage.pageSettingsUi.activePagePos = null;
			},
		});

		const storage = instance.storage.pageSettingsUi;
		storage.openPageSettings = (pos: number) => {
			const closing =
				pageSettingsOpen && storage.activePagePos === pos;
			if (closing) {
				pageSettingsOpen = false;
				storage.activePagePos = null;
				instance.view.dispatch(
					instance.state.tr.setMeta("pageSettingsUi", { activePagePos: null }),
				);
				return;
			}

			pageSettingsPos = pos;
			storage.activePagePos = pos;
			pageSettingsOpen = true;
			// Notify node views (settingsActive) without mutating doc content.
			instance.view.dispatch(
				instance.state.tr.setMeta("pageSettingsUi", { activePagePos: pos }),
			);
		};

		editor = instance;
	});

	function onPageSettingsOpenChange(open: boolean) {
		pageSettingsOpen = open;
		if (!editor) return;
		const activePagePos = open ? pageSettingsPos : null;
		editor.storage.pageSettingsUi.activePagePos = activePagePos;
		editor.view.dispatch(
			editor.state.tr.setMeta("pageSettingsUi", { activePagePos }),
		);
	}

	async function exportPdf() {
		if (!editor || exportBusy) return;
		exportBusy = true;
		exportMessage = null;
		exportError = false;
		try {
			const result = await exportDocumentPdf(editor.getJSON());
			downloadPdfBytes(result.bytes, result.filename);
			exportMessage = "PDF exportado.";
		} catch (cause) {
			exportError = true;
			if (cause instanceof CompileIrError) {
				exportMessage = `Exportação bloqueada: o nó "${cause.nodeType}" não é suportado. Remova ou substitua o bloco.`;
			} else if (cause instanceof ExportPdfError) {
				exportMessage = cause.message;
			} else {
				exportMessage =
					cause instanceof Error ? cause.message : "Falha ao exportar PDF.";
			}
		} finally {
			exportBusy = false;
		}
	}

	onDestroy(() => {
		editor?.destroy();
	});
</script>

<Sidebar.Provider
	class="min-h-svh bg-canvas"
	style="--editor-chrome-height: {chromeHeight}px"
>
	{#if editor}
		<EditorSidebar {editor} revision={editorRevision} />
		<Sidebar.Inset class="relative bg-canvas" data-testid="editor-root">
			<div
				bind:clientHeight={chromeHeight}
				class="bg-background/95 sticky top-0 z-30 border-b border-border backdrop-blur-md"
			>
				<div class="flex items-center justify-between gap-3 px-4 py-2">
					<div class="flex items-center gap-2">
						<Sidebar.Trigger class="-ms-1" aria-label="Abrir ou fechar painel lateral" />
						<div>
							<h1 class="font-heading text-sm font-semibold tracking-tight text-foreground">
								Materialize
							</h1>
							<p class="text-xs text-muted-foreground">
								Editor de materiais didáticos
							</p>
						</div>
					</div>
					<div class="flex flex-wrap items-center gap-3">
						<p class="hidden text-xs text-muted-foreground lg:block">
							Use o handle ··· à esquerda do bloco para inserir, converter ou remover
						</p>
						{#if exportMessage}
							<p
								class="text-xs {exportError
									? 'text-destructive'
									: 'text-muted-foreground'}"
								role={exportError ? "alert" : "status"}
								data-testid="export-pdf-message"
							>
								{exportMessage}
							</p>
						{/if}
						<Button
							variant="outline"
							size="sm"
							disabled={exportBusy}
							aria-label="Exportar documento como PDF"
							data-testid="export-pdf"
							onclick={() => exportPdf()}
						>
							{#if exportBusy}
								<span class="size-3.5 animate-pulse">…</span>
							{:else}
								<FileDown class="size-3.5" />
							{/if}
							Exportar PDF
						</Button>
						<Button
							variant="outline"
							size="sm"
							aria-label="Inserir nova página"
							data-testid="insert-page"
							onclick={() => editor?.chain().focus().insertPage().run()}
						>
							<FilePlus class="size-3.5" />
							Nova página
						</Button>
						<Button
							variant="outline"
							size="sm"
							aria-label="Inserir página livre"
							data-testid="insert-freeform-page"
							onclick={() => editor?.chain().focus().insertFreeformPage().run()}
						>
							<FilePlus class="size-3.5" />
							Página livre
						</Button>
						<Button
							variant={proofPanelOpen ? "secondary" : "outline"}
							size="sm"
							aria-pressed={proofPanelOpen}
							aria-expanded={proofPanelOpen}
							aria-label="Mostrar ou ocultar prova de impressão"
							data-testid="toggle-proof-panel"
							onclick={() => (proofPanelOpen = !proofPanelOpen)}
						>
							<FileText class="size-3.5" />
							Prova
						</Button>
						<Button
							variant={jsonPanelOpen ? "secondary" : "outline"}
							size="sm"
							aria-pressed={jsonPanelOpen}
							aria-expanded={jsonPanelOpen}
							aria-label="Mostrar ou ocultar painel JSON"
							data-testid="toggle-json-panel"
							onclick={() => (jsonPanelOpen = !jsonPanelOpen)}
						>
							<Braces class="size-3.5" />
							JSON
						</Button>
					</div>
				</div>
			</div>

			<main class="min-w-0 flex-1">
				{#if proofPanelOpen}
					<div class="flex min-h-[calc(100vh-var(--editor-chrome-height))] min-w-0 flex-row">
						<section
							class="flex min-w-0 flex-1 flex-col border-r border-border bg-canvas"
							aria-label="Edição"
						>
							<div
								class="bg-background/95 sticky top-[var(--editor-chrome-height)] z-20 border-b border-border px-4 py-2"
							>
								<h2 class="text-xs font-semibold text-muted-foreground">Edição</h2>
							</div>
							<div
								class="min-h-0 flex-1 overflow-y-auto overflow-x-auto px-4 py-6"
								data-testid="editor-canvas"
							>
								<EditorContent {editor} />
								<TextFormattingBubbleMenu {editor} revision={editorRevision} />
							</div>
						</section>
						<ProofPanel
							bind:open={proofPanelOpen}
							revision={editorRevision}
							getJson={() => editor!.getJSON()}
						/>
					</div>
				{:else}
					<div class="px-4 py-6" data-testid="editor-canvas">
						<EditorContent {editor} />
						<TextFormattingBubbleMenu {editor} revision={editorRevision} />
					</div>
				{/if}
			</main>

			<JsonPanel
				bind:open={jsonPanelOpen}
				json={jsonPreview}
				onImport={(doc) => {
					if (!editor) return false;
					return editor.commands.setContent(doc);
				}}
			/>
		</Sidebar.Inset>
		<!-- nested=contents: context only — avoids a second w-full wrapper stealing layout -->
		<Sidebar.Provider
			open={pageSettingsOpen}
			onOpenChange={onPageSettingsOpenChange}
			enableCookie={false}
			enableShortcut={false}
			nested
		>
			<PageSettingsSidebar
				{editor}
				revision={editorRevision}
				pagePos={pageSettingsPos}
			/>
		</Sidebar.Provider>
	{/if}
</Sidebar.Provider>
