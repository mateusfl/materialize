<script lang="ts">
	import type { Editor } from 'svelte-tiptap';
	import PageLayoutSection from './PageLayoutSection.svelte';
	import PagesSection from './PagesSection.svelte';

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();
</script>

<aside
	class="sticky top-[var(--editor-chrome-height)] z-10 flex h-[calc(100vh-var(--editor-chrome-height))] w-64 shrink-0 flex-col self-start border-r border-stone-200/80 bg-[#f7f4ef]/95 backdrop-blur-sm"
	aria-label="Painel lateral do editor"
>
	<div class="min-h-0 flex-1 overflow-y-auto py-2">
		<PageLayoutSection {editor} {revision} />
		<PagesSection {editor} />
	</div>
</aside>
