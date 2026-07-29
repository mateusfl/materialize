<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import { Button } from '$lib/components/ui/button';
	import {
		A4_HEIGHT_PX,
		A4_PREVIEW_HEIGHT_PX,
		A4_PREVIEW_WIDTH_PX,
		A4_WIDTH_PX,
		PAGE_PREVIEW_SCALE,
		resolveChromeParts,
	} from '../types';
	import { resolvePageChrome, resolvePageSettings } from '../utils/pageLayout';
	import { getPageNumberAtPos } from '../utils/pageNumber';

	let { node, editor, getPos, deleteNode }: NodeViewProps = $props();

	let pageNumber = $state(1);
	let pagePos = $state(0);
	let settingsActive = $state(false);

	$effect(() => {
		if (!editor) return;

		const sync = () => {
			const pos = typeof getPos === 'function' ? getPos() : null;
			pagePos = typeof pos === 'number' ? pos : 0;
			pageNumber = getPageNumberAtPos(editor, pos);
			settingsActive =
				editor.storage.pageSettingsUi.activePagePos === pagePos;
		};

		sync();
		editor.on('transaction', sync);
		return () => {
			editor.off('transaction', sync);
		};
	});

	const settings = $derived(
		resolvePageSettings(node.attrs, editor?.state.doc.attrs.pageDefaults),
	);

	const headerParts = $derived(
		resolveChromeParts(settings.header, pageNumber, {
			showPageNumber: settings.header.showPageNumber ?? true,
		}),
	);

	const footerParts = $derived(resolveChromeParts(settings.footer, pageNumber));

	const canDelete = $derived((editor?.state.doc.childCount ?? 1) > 1);

	const chrome = $derived(
		resolvePageChrome(node.attrs, editor?.state.doc.attrs.pageDefaults),
	);

	const pageStyle = $derived(
		Object.entries(chrome.style)
			.map(([key, value]) => `${key}: ${value}`)
			.join('; '),
	);

	const bodyPadStyle = $derived(
		Object.entries(chrome.bodyPaddingStyle)
			.map(([key, value]) => `${key}: ${value}`)
			.join('; '),
	);

	const headerFooterPadStyle = $derived(
		`padding-left: ${chrome.bodyPaddingStyle['padding-left']}; padding-right: ${chrome.bodyPaddingStyle['padding-right']}`,
	);

	function openPageSettings() {
		editor?.storage.pageSettingsUi.openPageSettings?.(pagePos);
	}
</script>

<NodeViewWrapper
	data-type="page"
	class="page-node relative mx-auto mb-6 max-w-full"
	style="{pageStyle}; width: {A4_PREVIEW_WIDTH_PX}px; height: {A4_PREVIEW_HEIGHT_PX}px;"
>
	<!-- Outside scale transform so controls stay readable and float over the page. -->
	<div
		class="absolute top-2 right-2 z-10 flex gap-1.5"
		contenteditable="false"
	>
		<Button
			variant="outline"
			size="icon"
			class="size-8 rounded-md bg-background/95 shadow-sm backdrop-blur-sm {settingsActive
				? 'border-primary bg-primary/5 text-primary'
				: ''}"
			aria-label="Configurações da página"
			title="Configurações"
			onclick={openPageSettings}
		>
			<SettingsIcon class="size-4" />
		</Button>
		{#if canDelete}
			<Button
				variant="outline"
				size="icon"
				class="size-8 rounded-md bg-background/95 text-muted-foreground shadow-sm backdrop-blur-sm hover:text-destructive"
				aria-label="Excluir página"
				title="Excluir"
				onclick={() => deleteNode()}
			>
				<Trash2Icon class="size-4" />
			</Button>
		{/if}
	</div>

	<div
		class="page-scale-root origin-top-left"
		style="width: {A4_WIDTH_PX}px; height: {A4_HEIGHT_PX}px; transform: scale({PAGE_PREVIEW_SCALE});"
	>
		<div
			class="page-shell relative flex flex-col overflow-hidden rounded-sm bg-white shadow-[0_8px_30px_rgb(0_0_0_/0.12)] ring-1 ring-stone-300"
			style:height="{A4_HEIGHT_PX}px"
			style:max-height="{A4_HEIGHT_PX}px"
		>
			<header
				class="shrink-0 border-b border-stone-200 pt-6 pb-3"
				style={headerFooterPadStyle}
				contenteditable="false"
			>
				<div
					class="mb-2 text-[10px] font-medium tracking-wide text-stone-400 uppercase"
				>
					Página {pageNumber}
				</div>
				<div
					class="grid grid-cols-3 gap-2 font-serif text-[11px] text-stone-500"
				>
					<span>{headerParts.left}</span>
					<span class="text-center">{headerParts.center}</span>
					<span class="text-right">{headerParts.right}</span>
				</div>
			</header>

			<div
				class="page-body relative min-h-0 flex-1 overflow-hidden font-serif leading-relaxed text-stone-800"
				style="{bodyPadStyle}; font-size: var(--page-type-body-size); font-weight: var(--page-type-body-weight);"
			>
				<div
					class="page-overflow-hint pointer-events-none absolute inset-x-0 bottom-1 z-10 hidden text-center text-[10px] font-medium text-amber-700"
					contenteditable="false"
					aria-live="polite"
				>
					Conteúdo ultrapassa o espaço da página
				</div>
				<NodeViewContent class="page-content min-h-0 outline-none" />
			</div>

			<footer
				class="shrink-0 border-t border-stone-200 pt-3 pb-6"
				style={headerFooterPadStyle}
				contenteditable="false"
			>
				<div
					class="grid grid-cols-3 gap-2 font-serif text-[11px] text-stone-500"
				>
					<span>{footerParts.left}</span>
					<span class="text-center">{footerParts.center}</span>
					<span class="text-right">{footerParts.right}</span>
				</div>
			</footer>
		</div>
	</div>
</NodeViewWrapper>

<style>
	:global(.page-content h1) {
		font-size: var(--page-type-h1-size);
		font-weight: var(--page-type-h1-weight);
	}
	:global(.page-content h2) {
		font-size: var(--page-type-h2-size);
		font-weight: var(--page-type-h2-weight);
	}
	:global(.page-content h3) {
		font-size: var(--page-type-h3-size);
		font-weight: var(--page-type-h3-weight);
	}
	:global(.page-content h4) {
		font-size: var(--page-type-h4-size);
		font-weight: var(--page-type-h4-weight);
	}
	:global(.page-content p) {
		font-size: var(--page-type-body-size);
		font-weight: var(--page-type-body-weight);
	}
</style>
