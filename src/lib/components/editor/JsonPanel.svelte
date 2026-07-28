<script lang="ts">
	import { ScrollArea } from "$lib/components/ui/scroll-area";
	import { Separator } from "$lib/components/ui/separator";

	type Props = {
		json: string;
	};

	let { json }: Props = $props();
</script>

<aside
	class="json-panel bg-background/95 sticky top-[var(--editor-chrome-height)] z-10 flex h-[calc(100vh-var(--editor-chrome-height))] w-[min(100vw-4rem,360px)] min-w-[320px] shrink-0 flex-col self-start border-l border-border backdrop-blur-sm max-xl:fixed max-xl:right-0 max-xl:z-30 max-xl:shadow-xl"
	aria-label="JSON do documento"
>
	<div class="px-4 py-3">
		<h2 class="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
			JSON do documento
		</h2>
	</div>
	<Separator />
	<div class="min-h-0 flex-1">
		<ScrollArea class="h-full">
			<pre class="text-foreground p-4 text-[11px] leading-snug">{json}</pre>
		</ScrollArea>
	</div>
</aside>
