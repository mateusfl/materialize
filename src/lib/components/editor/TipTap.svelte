<script lang="ts">
	import Braces from "@lucide/svelte/icons/braces";
	import FilePlus from "@lucide/svelte/icons/file-plus";
	import { onDestroy, onMount } from "svelte";
	import { Editor, EditorContent } from "svelte-tiptap";
	import { Button } from "$lib/components/ui/button";
	import * as Sidebar from "$lib/components/ui/sidebar";
	import { createEditorExtensions } from "$lib/editor/createExtensions";
	import { demoContent } from "$lib/editor/demoContent";
	import { A4_PREVIEW_WIDTH_PX, PAGE_ACTIONS_RAIL_PX } from "$lib/editor/types";
	import EditorSidebar from "./EditorSidebar.svelte";
	import JsonPanel from "./JsonPanel.svelte";
	import PageSettingsSidebar from "./PageSettingsSidebar.svelte";
	import TextFormattingBubbleMenu from "./TextFormattingBubbleMenu.svelte";

	let editor = $state<Editor | null>(null);
	let editorRevision = $state(0);
	let chromeHeight = $state(0);
	let jsonPanelOpen = $state(false);
	let pageSettingsOpen = $state(false);
	let pageSettingsPos = $state(0);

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

	onDestroy(() => {
		editor?.destroy();
	});
</script>

<Sidebar.Provider
	class="min-h-svh bg-neutral-100"
	style="--editor-chrome-height: {chromeHeight}px"
>
	{#if editor}
		<EditorSidebar {editor} revision={editorRevision} />
		<Sidebar.Inset class="relative bg-neutral-100" data-testid="editor-root">
			<div
				bind:clientHeight={chromeHeight}
				class="bg-background/95 sticky top-0 z-30 border-b border-border shadow-sm backdrop-blur-md"
			>
				<div class="flex items-center justify-between gap-3 px-4 py-2">
					<div class="flex items-center gap-2">
						<Sidebar.Trigger class="-ms-1" aria-label="Abrir ou fechar painel lateral" />
						<div>
							<p class="font-heading text-sm font-semibold tracking-tight text-foreground">
								Materialize
							</p>
							<p class="text-muted-foreground text-[11px]">
								Editor de materiais didáticos
							</p>
						</div>
					</div>
					<div class="flex items-center gap-3">
						<p class="text-muted-foreground hidden text-[11px] lg:block">
							Use o handle ··· à esquerda do bloco para inserir, converter ou remover
						</p>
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
				<div class="px-4 py-6" data-testid="editor-canvas">
					<EditorContent {editor} />
					<TextFormattingBubbleMenu {editor} revision={editorRevision} />
				</div>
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
