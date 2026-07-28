<script lang="ts">
	import FilePlus from "@lucide/svelte/icons/file-plus";
	import type { Editor } from "svelte-tiptap";
	import { Button } from "$lib/components/ui/button";
	import EditorSidebarSection from "./EditorSidebarSection.svelte";

	type Props = {
		editor: Editor;
	};

	let { editor }: Props = $props();
</script>

<EditorSidebarSection title="Páginas">
	<Button
		class="w-full"
		onclick={() => editor.chain().focus().insertPage().run()}
	>
		<FilePlus class="size-4" />
		<span>Nova página</span>
	</Button>
</EditorSidebarSection>
