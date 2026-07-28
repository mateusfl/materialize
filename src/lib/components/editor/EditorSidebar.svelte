<script lang="ts">
	import type { Editor } from "svelte-tiptap";
	import { ScrollArea } from "$lib/components/ui/scroll-area";
	import PageLayoutSection from "./PageLayoutSection.svelte";
	import PagesSection from "./PagesSection.svelte";

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();
</script>

<aside
	class="bg-background/95 sticky top-[var(--editor-chrome-height)] z-10 flex h-[calc(100vh-var(--editor-chrome-height))] w-64 shrink-0 flex-col self-start border-r border-border backdrop-blur-sm"
	aria-label="Painel lateral do editor"
>
	<div class="min-h-0 flex-1">
		<ScrollArea class="h-full">
			<div class="py-2">
				<PageLayoutSection {editor} {revision} />
				<PagesSection {editor} />
			</div>
		</ScrollArea>
	</div>
</aside>
