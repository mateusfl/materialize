<script lang="ts">
	import FilePlus from "@lucide/svelte/icons/file-plus";
	import LayoutTemplate from "@lucide/svelte/icons/layout-template";
	import type { Editor } from "svelte-tiptap";
	import { Button } from "$lib/components/ui/button";
	import EditorSidebarSection from "./EditorSidebarSection.svelte";

	type Props = {
		editor: Editor;
	};

	let { editor }: Props = $props();
</script>

<EditorSidebarSection title="Páginas">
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
</EditorSidebarSection>
