<script lang="ts">
	import { onDestroy, onMount } from "svelte";
	import { Editor, EditorContent } from "svelte-tiptap";
	import { createEditorExtensions } from "./createExtensions";
	import { demoContent } from "./demoContent";
	import { A4_PREVIEW_WIDTH_PX, TOOLBAR_MAX_WIDTH_PX } from "./types";
	import Toolbar from "./Toolbar.svelte";

	let editor = $state<Editor | null>(null);
	let jsonPreview = $state("");
	let editorRevision = $state(0);

	const canvasMaxWidth = A4_PREVIEW_WIDTH_PX + 48;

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
			onTransaction: ({ editor: currentEditor }) => {
				editorRevision++;
				jsonPreview = JSON.stringify(currentEditor.getJSON(), null, 2);
			},
		});
		editor = instance;
		jsonPreview = JSON.stringify(instance.getJSON(), null, 2);
	});

	onDestroy(() => {
		editor?.destroy();
	});
</script>

<div class="min-h-screen bg-stone-300">
	{#if editor}
		<div
			class="sticky top-0 z-20 border-b border-stone-200/80 bg-[#f7f4ef]/95 shadow-sm backdrop-blur-md"
		>
			<div class="mx-auto px-3" style:max-width="{TOOLBAR_MAX_WIDTH_PX}px">
				<div
					class="flex items-center justify-between gap-3 border-b border-stone-200/60 py-2"
				>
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
					<p class="hidden text-[11px] text-stone-400 sm:block">
						Clique no handle ··· para remover um bloco
					</p>
				</div>
				<Toolbar {editor} revision={editorRevision} />
			</div>
		</div>

		<div class="px-4 py-6">
			<EditorContent {editor} />
		</div>

		<div class="mx-auto px-4 pb-10" style:max-width="{canvasMaxWidth}px">
			<details class="rounded-lg bg-white p-3 shadow-sm ring-1 ring-stone-200">
				<summary
					class="cursor-pointer text-sm font-semibold text-stone-700 select-none"
				>
					JSON do documento (getJSON)
				</summary>
				<pre
					class="mt-3 max-h-72 overflow-auto rounded bg-stone-50 p-3 text-[11px] leading-snug text-stone-700"
				>{jsonPreview}</pre>
			</details>
		</div>
	{/if}
</div>
