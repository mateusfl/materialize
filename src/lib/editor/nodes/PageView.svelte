<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import { Button } from '$lib/components/ui/button';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import * as Collapsible from '$lib/components/ui/collapsible';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import {
		A4_HEIGHT_PX,
		A4_PREVIEW_HEIGHT_PX,
		A4_PREVIEW_WIDTH_PX,
		A4_WIDTH_PX,
		PAGE_PREVIEW_SCALE,
		type FooterConfig,
		type HeaderConfig,
		resolveChromeParts,
	} from '../types';
	import { resolvePageChrome } from '../utils/pageLayout';
	import { getPageNumberAtPos } from '../utils/pageNumber';

	let { node, editor, getPos, updateAttributes, deleteNode }: NodeViewProps =
		$props();

	const header = $derived((node.attrs.header as HeaderConfig) ?? {});
	const footer = $derived((node.attrs.footer as FooterConfig) ?? {});

	let pageNumber = $state(1);
	let footerOpen = $state(false);

	$effect(() => {
		if (!editor) return;

		const sync = () => {
			pageNumber = getPageNumberAtPos(
				editor,
				typeof getPos === 'function' ? getPos() : null,
			);
		};

		sync();
		editor.on('transaction', sync);
		return () => {
			editor.off('transaction', sync);
		};
	});

	const headerParts = $derived(
		resolveChromeParts(header, pageNumber, {
			showPageNumber: header.showPageNumber ?? true,
		}),
	);

	const footerParts = $derived(resolveChromeParts(footer, pageNumber));

	const canDelete = $derived((editor?.state.doc.childCount ?? 1) > 1);

	const chrome = $derived(
		resolvePageChrome(node.attrs.layout, editor?.state.doc.attrs.pageDefaults),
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

	const compactInputClass = 'h-7 text-xs';

	function updateHeader(field: keyof HeaderConfig, value: string | boolean) {
		updateAttributes({
			header: { ...header, [field]: value },
		});
	}

	function updateFooter(field: keyof FooterConfig, value: string) {
		updateAttributes({
			footer: { ...footer, [field]: value },
		});
	}
</script>

<NodeViewWrapper
	data-type="page"
	class="page-node relative mx-auto mb-6 max-w-full"
	style="{pageStyle}; width: {A4_PREVIEW_WIDTH_PX}px; height: {A4_PREVIEW_HEIGHT_PX}px;"
>
	<div
		class="page-scale-root origin-top-left"
		style="width: {A4_WIDTH_PX}px; height: {A4_HEIGHT_PX}px; transform: scale({PAGE_PREVIEW_SCALE});"
	>
	<div
		class="page-shell flex flex-col overflow-hidden rounded-sm bg-white shadow-[0_8px_30px_rgb(0_0_0_/0.12)] ring-1 ring-stone-300"
		style:height="{A4_HEIGHT_PX}px"
		style:max-height="{A4_HEIGHT_PX}px"
	>
		<header
			class="shrink-0 border-b border-stone-200 pt-6 pb-3"
			style={headerFooterPadStyle}
			contenteditable="false"
		>
			<div
				class="mb-2 flex items-center justify-between text-[10px] font-medium tracking-wide text-stone-400 uppercase"
			>
				<span>Página {pageNumber}</span>
				{#if canDelete}
					<Button
						variant="ghost"
						size="xs"
						class="h-auto px-1.5 py-0.5 text-[10px] text-stone-400 hover:text-destructive"
						onclick={() => deleteNode()}
					>
						Remover página
					</Button>
				{/if}
			</div>
			<div class="grid grid-cols-3 gap-2 text-xs text-stone-600">
				<div class="flex flex-col gap-0.5">
					<Label class="text-[10px] text-stone-400">Cabeçalho · esquerda</Label>
					<Input
						class={compactInputClass}
						type="text"
						value={header.left ?? ''}
						oninput={(e) =>
							updateHeader('left', (e.currentTarget as HTMLInputElement).value)}
					/>
				</div>
				<div class="flex flex-col gap-0.5">
					<Label class="text-[10px] text-stone-400">centro</Label>
					<Input
						class={compactInputClass}
						type="text"
						value={header.center ?? ''}
						oninput={(e) =>
							updateHeader(
								'center',
								(e.currentTarget as HTMLInputElement).value,
							)}
					/>
				</div>
				<div class="flex flex-col gap-0.5">
					<Label class="text-[10px] text-stone-400">direita</Label>
					<Input
						class={compactInputClass}
						type="text"
						value={header.right ?? ''}
						oninput={(e) =>
							updateHeader(
								'right',
								(e.currentTarget as HTMLInputElement).value,
							)}
					/>
				</div>
			</div>
			<div class="mt-2 flex items-center gap-2">
				<Checkbox
					id="show-page-number-{pageNumber}"
					checked={header.showPageNumber ?? true}
					onCheckedChange={(checked) =>
						updateHeader('showPageNumber', checked === true)}
				/>
				<Label
					for="show-page-number-{pageNumber}"
					class="cursor-pointer text-[11px] font-normal text-stone-500"
				>
					Exibir número da página
				</Label>
			</div>
			<div
				class="mt-3 grid grid-cols-3 gap-2 border-t border-dashed border-stone-100 pt-2 font-serif text-[11px] text-stone-500"
				aria-hidden="true"
			>
				<span>{headerParts.left}</span>
				<span class="text-center">{headerParts.center}</span>
				<span class="text-right">{headerParts.right}</span>
			</div>
		</header>

		<div
			class="page-body relative min-h-0 flex-1 overflow-hidden font-serif text-[11pt] leading-relaxed text-stone-800"
			style={bodyPadStyle}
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
			<Collapsible.Root bind:open={footerOpen}>
				<Collapsible.Trigger
					class="text-muted-foreground cursor-pointer text-[10px] tracking-wide uppercase select-none"
				>
					Rodapé
				</Collapsible.Trigger>
				<Collapsible.Content>
					<div class="mt-2 grid grid-cols-3 gap-2">
						<Input
							class={compactInputClass}
							type="text"
							placeholder="Esquerda"
							value={footer.left ?? ''}
							oninput={(e) =>
								updateFooter('left', (e.currentTarget as HTMLInputElement).value)}
						/>
						<Input
							class={compactInputClass}
							type="text"
							placeholder="Centro"
							value={footer.center ?? ''}
							oninput={(e) =>
								updateFooter(
									'center',
									(e.currentTarget as HTMLInputElement).value,
								)}
						/>
						<Input
							class={compactInputClass}
							type="text"
							placeholder="Direita"
							value={footer.right ?? ''}
							oninput={(e) =>
								updateFooter(
									'right',
									(e.currentTarget as HTMLInputElement).value,
								)}
						/>
					</div>
				</Collapsible.Content>
			</Collapsible.Root>
			<div
				class="mt-2 grid grid-cols-3 gap-2 font-serif text-[11px] text-stone-500"
				aria-hidden="true"
			>
				<span>{footerParts.left}</span>
				<span class="text-center">{footerParts.center}</span>
				<span class="text-right">{footerParts.right}</span>
			</div>
		</footer>
	</div>
	</div>
</NodeViewWrapper>
