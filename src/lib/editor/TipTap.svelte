<script lang="ts">
	import Braces from "lucide-svelte/icons/braces";
	import { onDestroy, onMount } from "svelte";
	import { Editor, EditorContent } from "svelte-tiptap";
	import { createEditorExtensions } from "./createExtensions";
	import { demoContent } from "./demoContent";
	import EditorSidebar from "./EditorSidebar.svelte";
	import JsonPanel from "./JsonPanel.svelte";
	import TextFormattingBubbleMenu from "./TextFormattingBubbleMenu.svelte";
	import { A4_PREVIEW_WIDTH_PX } from "./types";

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
	class="min-h-screen bg-stone-300"
	style="--editor-chrome-height: {chromeHeight}px"
>
	{#if editor}
		<div
			bind:clientHeight={chromeHeight}
			class="sticky top-0 z-20 border-b border-stone-200/80 bg-[#f7f4ef]/95 shadow-sm backdrop-blur-md"
		>
			<div class="flex items-center justify-between gap-3 px-4 py-2">
				<div>
					<p
						class="font-serif text-sm font-semibold tracking-tight text-stone-800"
					>
						Materialize
					</p>
					<p class="text-[11px] text-stone-500">
						Editor de materiais didáticos
					</p>
				</div>
				<div class="flex items-center gap-3">
					<p class="hidden text-[11px] text-stone-400 lg:block">
						Use o handle ··· à esquerda do bloco para inserir, converter ou remover
					</p>
					<button
						type="button"
						class="inline-flex h-8 items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 text-xs font-medium text-stone-600 transition-colors hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900 aria-pressed:border-stone-400 aria-pressed:bg-stone-100 aria-pressed:text-stone-900"
						aria-pressed={jsonPanelOpen}
						aria-expanded={jsonPanelOpen}
						aria-label="Mostrar ou ocultar painel JSON"
						onclick={() => (jsonPanelOpen = !jsonPanelOpen)}
					>
						<Braces size={14} strokeWidth={2} />
						JSON
					</button>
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
