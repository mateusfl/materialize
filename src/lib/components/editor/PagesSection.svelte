<script lang="ts">
	import FilePlus from "@lucide/svelte/icons/file-plus";
	import LayoutTemplate from "@lucide/svelte/icons/layout-template";
	import type { Editor } from "svelte-tiptap";
	import { Button } from "$lib/components/ui/button";
	import {
		buildDocumentOutline,
		scrollPageIntoView,
		type OutlineNode,
	} from "$lib/editor/outline";
	import DocumentTree from "./document-tree/DocumentTree.svelte";
	import OutlineNodes from "./document-tree/OutlineNodes.svelte";

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();

	const outline = $derived.by((): OutlineNode[] => {
		void revision;
		return buildDocumentOutline(editor.state.doc);
	});

	function onNavigatePage(pagePos: number) {
		scrollPageIntoView(editor, pagePos);
	}
</script>

<div class="flex flex-col gap-3 px-2 pb-2">
	<p class="px-0 text-xs font-semibold text-muted-foreground">Páginas</p>
	<div class="flex flex-col gap-2">
		<Button
			class="w-full"
			onclick={() => editor.chain().focus().insertPage().run()}
		>
			<FilePlus class="size-4" />
			<span>Nova página</span>
		</Button>
		<Button
			variant="outline"
			class="w-full"
			onclick={() => editor.chain().focus().insertFreeformPage().run()}
		>
			<LayoutTemplate class="size-4" />
			<span>Nova página livre</span>
		</Button>
	</div>

	{#if outline.length > 0}
		<DocumentTree>
			<OutlineNodes nodes={outline} {onNavigatePage} />
		</DocumentTree>
	{/if}
</div>
