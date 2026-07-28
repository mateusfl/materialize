<script lang="ts">
	type Props = {
		json: string;
	};

	let { json }: Props = $props();
</script>

<aside
	class="json-panel sticky top-[var(--editor-chrome-height)] z-10 flex h-[calc(100vh-var(--editor-chrome-height))] w-[min(100vw-4rem,360px)] min-w-[320px] shrink-0 flex-col self-start border-l border-stone-200/80 bg-[#f7f4ef]/95 backdrop-blur-sm max-xl:fixed max-xl:right-0 max-xl:z-30 max-xl:shadow-xl"
	aria-label="JSON do documento"
>
	<div class="border-b border-stone-200/80 px-4 py-3">
		<h2
			class="text-[10px] font-semibold tracking-wider text-stone-400 uppercase"
		>
			JSON do documento
		</h2>
	</div>
	<pre
		class="min-h-0 flex-1 overflow-auto p-4 text-[11px] leading-snug text-stone-700"
	>{json}</pre>
</aside>
