<script lang="ts">
	import Braces from "@lucide/svelte/icons/braces";
	import { onDestroy, onMount } from "svelte";
	import { Editor, EditorContent } from "svelte-tiptap";
	import { Button } from "$lib/components/ui/button";
	import { createEditorExtensions } from "$lib/editor/createExtensions";
	import { demoContent } from "$lib/editor/demoContent";
	import { A4_PREVIEW_WIDTH_PX } from "$lib/editor/types";
	import EditorSidebar from "./EditorSidebar.svelte";
	import JsonPanel from "./JsonPanel.svelte";
	import TextFormattingBubbleMenu from "./TextFormattingBubbleMenu.svelte";

	let editor = $state<Editor | null>(null);
	let editorRevision = $state(0);
	let chromeHeight = $state(0);
	let jsonPanelOpen = $state(false);

	const canvasMaxWidth = A4_PREVIEW_WIDTH_PX + 48;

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
			onTransaction: () => {
				editorRevision++;
			},
		});
		editor = instance;
	});

	onDestroy(() => {
		editor?.destroy();
	});
</script>

<div
	class="min-h-screen bg-neutral-100"
	style="--editor-chrome-height: {chromeHeight}px"
>
	{#if editor}
		<div
			bind:clientHeight={chromeHeight}
			class="bg-background/95 sticky top-0 z-20 border-b border-border shadow-sm backdrop-blur-md"
		>
			<div class="flex items-center justify-between gap-3 px-4 py-2">
				<div>
					<p class="font-heading text-sm font-semibold tracking-tight text-foreground">
						Materialize
					</p>
					<p class="text-muted-foreground text-[11px]">
						Editor de materiais didáticos
					</p>
				</div>
				<div class="flex items-center gap-3">
					<p class="text-muted-foreground hidden text-[11px] lg:block">
						Use o handle ··· à esquerda do bloco para inserir, converter ou remover
					</p>
					<Button
						variant={jsonPanelOpen ? "secondary" : "outline"}
						size="sm"
						aria-pressed={jsonPanelOpen}
						aria-expanded={jsonPanelOpen}
						aria-label="Mostrar ou ocultar painel JSON"
						onclick={() => (jsonPanelOpen = !jsonPanelOpen)}
					>
						<Braces class="size-3.5" />
						JSON
					</Button>
				</div>
			</div>
		</div>

		<div class="flex">
			<EditorSidebar {editor} revision={editorRevision} />

			<main class="min-w-0 flex-1">
				<div class="px-4 py-6">
					<EditorContent {editor} />
					<TextFormattingBubbleMenu {editor} revision={editorRevision} />
				</div>
			</main>

			{#if jsonPanelOpen}
				<JsonPanel json={jsonPreview} />
			{/if}
		</div>
	{/if}
</div>
