<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import ImagePlusIcon from '@lucide/svelte/icons/image-plus';
	import TypeIcon from '@lucide/svelte/icons/type';
	import { Button } from '$lib/components/ui/button';
	import FreeformImageDialog, {
		type FreeformImageInsert,
	} from '$lib/components/editor/FreeformImageDialog.svelte';
	import {
		DEFAULT_FREEFORM_TEXT,
		isFreeformMode,
	} from '../freeform/geometry';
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
	let imageDialogOpen = $state(false);

	const isFreeform = $derived(isFreeformMode(node.attrs.mode));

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
		Object.entries(chrome.headerFooterPaddingStyle)
			.map(([key, value]) => `${key}: ${value}`)
			.join('; '),
	);

	function openPageSettings() {
		editor?.storage.pageSettingsUi.openPageSettings?.(pagePos);
	}

	function addFreeformText() {
		if (!editor) return;
		const pos = typeof getPos === 'function' ? getPos() : null;
		if (typeof pos !== 'number') return;
		editor
			.chain()
			.focus(pos + 1)
			.insertFreeformText({ text: DEFAULT_FREEFORM_TEXT })
			.run();
	}

	function openImageDialog() {
		imageDialogOpen = true;
	}

	function insertFreeformImage(image: FreeformImageInsert) {
		if (!editor) return;
		const pos = typeof getPos === 'function' ? getPos() : null;
		if (typeof pos !== 'number') return;
		editor
			.chain()
			.focus(pos + 1)
			.insertFreeformImage({
				src: image.src,
				alt: image.alt,
				w: image.w,
				h: image.h,
			})
			.run();
	}
</script>

<NodeViewWrapper
	data-type="page"
	data-testid="page-node"
	data-mode={isFreeform ? 'freeform' : 'flow'}
	class="page-node relative mx-auto mb-6 max-w-full"
	style="{pageStyle}; width: {A4_PREVIEW_WIDTH_PX}px; height: {A4_PREVIEW_HEIGHT_PX}px;"
>
	<div
		class="absolute top-2 left-full z-10 ml-2 flex flex-col gap-1.5"
		contenteditable="false"
	>
		<Button
			variant="outline"
			size="icon"
			class="size-8 rounded-md bg-background/95 shadow-sm backdrop-blur-sm {settingsActive
				? 'border-primary bg-primary/5 text-primary'
				: ''}"
			aria-label={settingsActive
				? 'Fechar configurações da página'
				: 'Configurações da página'}
			aria-pressed={settingsActive}
			title={settingsActive ? 'Fechar configurações' : 'Configurações'}
			onclick={openPageSettings}
		>
			<SettingsIcon class="size-4" />
		</Button>
		{#if isFreeform}
			<Button
				variant="outline"
				size="icon"
				class="size-8 rounded-md bg-background/95 shadow-sm backdrop-blur-sm"
				aria-label="Inserir texto"
				title="Inserir texto"
				onclick={addFreeformText}
			>
				<TypeIcon class="size-4" />
			</Button>
			<Button
				variant="outline"
				size="icon"
				class="size-8 rounded-md bg-background/95 shadow-sm backdrop-blur-sm"
				aria-label="Inserir imagem"
				title="Inserir imagem"
				onclick={openImageDialog}
			>
				<ImagePlusIcon class="size-4" />
			</Button>
		{/if}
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

	{#if isFreeform}
		<FreeformImageDialog
			bind:open={imageDialogOpen}
			onInsert={insertFreeformImage}
		/>
	{/if}

	<div class="absolute inset-0 overflow-hidden rounded-sm">
		<div
			class="page-scale-root origin-top-left"
			style="width: {A4_WIDTH_PX}px; height: {A4_HEIGHT_PX}px; transform: scale({PAGE_PREVIEW_SCALE});"
		>
			<div
				class="page-shell relative flex flex-col overflow-hidden rounded-sm bg-white shadow-[0_8px_30px_rgb(0_0_0_/0.12)] ring-1 ring-stone-300 {isFreeform
					? 'ring-teal-600/40'
					: ''}"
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
						Página {pageNumber}{#if isFreeform}
							<span class="text-teal-700"> · livre</span>{/if}
					</div>
					<div class="page-chrome-text grid grid-cols-3 gap-2 font-serif text-stone-500">
						<span>{headerParts.left}</span>
						<span class="text-center">{headerParts.center}</span>
						<span class="text-right">{headerParts.right}</span>
					</div>
				</header>

				<div
					class="page-body relative min-h-0 flex-1 overflow-hidden font-serif leading-relaxed text-stone-800"
					style={bodyPadStyle}
				>
					{#if !isFreeform}
						<div
							class="page-overflow-hint pointer-events-none absolute inset-x-0 bottom-1 z-10 hidden text-center text-[10px] font-medium text-amber-700"
							contenteditable="false"
							aria-live="polite"
						>
							Conteúdo ultrapassa o espaço da página
						</div>
					{/if}
					{#if isFreeform}
						<div
							class="pointer-events-none absolute inset-0 z-0 opacity-[0.35]"
							style="background-image: linear-gradient(to right, rgb(0 0 0 / 4%) 1px, transparent 1px), linear-gradient(to bottom, rgb(0 0 0 / 4%) 1px, transparent 1px); background-size: 24px 24px;"
							contenteditable="false"
						></div>
						<span
							class="pointer-events-none absolute top-2 left-2 z-0 text-[10px] font-semibold tracking-wide text-stone-400 uppercase"
							contenteditable="false"
						>
							origem (0,0)
						</span>
						<NodeViewContent
							class="page-content page-content--freeform relative z-[1] h-full min-h-full w-full outline-none"
						/>
					{:else}
						<NodeViewContent class="page-content min-h-0 outline-none" />
					{/if}
				</div>

				<footer
					class="shrink-0 border-t border-stone-200 pt-3 pb-6"
					style={headerFooterPadStyle}
					contenteditable="false"
				>
					<div class="page-chrome-text grid grid-cols-3 gap-2 font-serif text-stone-500">
						<span>{footerParts.left}</span>
						<span class="text-center">{footerParts.center}</span>
						<span class="text-right">{footerParts.right}</span>
					</div>
				</footer>
			</div>
		</div>
	</div>
</NodeViewWrapper>
