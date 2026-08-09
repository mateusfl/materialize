<script lang="ts">
	import { paintPdfPage } from "$lib/export/paintPdfPage";
	import {
		A4_PREVIEW_HEIGHT_PX,
		A4_PREVIEW_WIDTH_PX,
	} from "$lib/editor/types";

	type Props = {
		pageId: string;
		bytes: Uint8Array;
	};

	let { pageId, bytes }: Props = $props();

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let paintError = $state<string | null>(null);

	$effect(() => {
		const canvas = canvasEl;
		const data = bytes;
		if (!canvas) return;

		const controller = new AbortController();
		paintError = null;

		void paintPdfPage(data, canvas, {
			cssWidth: A4_PREVIEW_WIDTH_PX,
			cssHeight: A4_PREVIEW_HEIGHT_PX,
			signal: controller.signal,
		}).catch((cause) => {
			if (controller.signal.aborted) return;
			if (cause instanceof DOMException && cause.name === "AbortError") return;
			paintError =
				cause instanceof Error ? cause.message : "Falha ao rasterizar a prova.";
		});

		return () => {
			controller.abort();
		};
	});
</script>

<div
	class="relative mx-auto mb-6 max-w-full overflow-hidden bg-white shadow-[0_8px_30px_rgb(0_0_0_/0.12)] ring-1 ring-stone-300"
	style="width: {A4_PREVIEW_WIDTH_PX}px; height: {A4_PREVIEW_HEIGHT_PX}px;"
	data-testid="proof-page"
	data-page-id={pageId}
>
	<canvas
		bind:this={canvasEl}
		class="block size-full bg-white"
		aria-label="Prova — {pageId}"
	></canvas>
	{#if paintError}
		<p
			class="absolute inset-x-0 bottom-0 bg-destructive/90 p-2 text-center text-xs text-destructive-foreground"
			role="alert"
		>
			{paintError}
		</p>
	{/if}
</div>
