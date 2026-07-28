<script lang="ts">
	import FilePlus from 'lucide-svelte/icons/file-plus';
	import type { Editor } from 'svelte-tiptap';
	import EditorSidebarSection from './EditorSidebarSection.svelte';

	type Props = {
		editor: Editor;
	};

	let { editor }: Props = $props();
</script>

<EditorSidebarSection title="Páginas">
	<button
		type="button"
		class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-stone-900 px-3 text-sm font-medium text-white transition-colors hover:bg-stone-800"
		onclick={() => editor.chain().focus().insertPage().run()}
	>
		<FilePlus size={16} strokeWidth={2} />
		<span>Nova página</span>
	</button>
</EditorSidebarSection>
