<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import {
		resolveChromeParts,
		type FooterConfig,
		type HeaderConfig,
	} from '../types';
	import { getPageNumberAtPos } from '../utils/pageNumber';

	let { node, editor, getPos, updateAttributes, deleteNode }: NodeViewProps =
		$props();

	const header = $derived((node.attrs.header as HeaderConfig) ?? {});
	const footer = $derived((node.attrs.footer as FooterConfig) ?? {});

	let pageNumber = $state(1);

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

	const inputClass =
		'rounded border border-stone-200 bg-stone-50 px-2 py-1 text-xs outline-none focus:border-stone-400 focus:bg-white';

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
	class="page-node relative mx-auto mb-8 w-[794px] max-w-full"
>
	<div
		class="flex min-h-[1123px] flex-col rounded-sm bg-white shadow-[0_8px_30px_rgb(0_0_0_/0.12)] ring-1 ring-stone-300"
	>
		<header class="shrink-0 border-b border-stone-200 px-10 pt-6 pb-3" contenteditable="false">
			<div
				class="mb-2 flex items-center justify-between text-[10px] font-medium tracking-wide text-stone-400 uppercase"
			>
				<span>Página {pageNumber}</span>
				{#if canDelete}
					<button
						type="button"
						class="rounded px-1.5 py-0.5 text-[10px] text-stone-400 hover:bg-red-50 hover:text-red-600"
						onclick={() => deleteNode()}
					>
						Remover página
					</button>
				{/if}
			</div>
			<div class="grid grid-cols-3 gap-2 text-xs text-stone-600">
				<label class="flex flex-col gap-0.5">
					<span class="text-[10px] text-stone-400">Cabeçalho · esquerda</span>
					<input
						class={inputClass}
						type="text"
						value={header.left ?? ''}
						oninput={(e) =>
							updateHeader('left', (e.currentTarget as HTMLInputElement).value)}
					/>
				</label>
				<label class="flex flex-col gap-0.5">
					<span class="text-[10px] text-stone-400">centro</span>
					<input
						class={inputClass}
						type="text"
						value={header.center ?? ''}
						oninput={(e) =>
							updateHeader(
								'center',
								(e.currentTarget as HTMLInputElement).value,
							)}
					/>
				</label>
				<label class="flex flex-col gap-0.5">
					<span class="text-[10px] text-stone-400">direita</span>
					<input
						class={inputClass}
						type="text"
						value={header.right ?? ''}
						oninput={(e) =>
							updateHeader(
								'right',
								(e.currentTarget as HTMLInputElement).value,
							)}
					/>
				</label>
			</div>
			<label class="mt-2 flex items-center gap-2 text-[11px] text-stone-500">
				<input
					type="checkbox"
					checked={header.showPageNumber ?? true}
					onchange={(e) =>
						updateHeader(
							'showPageNumber',
							(e.currentTarget as HTMLInputElement).checked,
						)}
				/>
				Exibir número da página
			</label>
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
			class="page-body relative flex-1 px-10 py-4 pl-12 font-serif text-[11pt] leading-relaxed text-stone-800"
		>
			<NodeViewContent class="page-content min-h-[12rem] outline-none" />
		</div>

		<footer
			class="shrink-0 border-t border-stone-200 px-10 pt-3 pb-6"
			contenteditable="false"
		>
			<details class="text-xs text-stone-500">
				<summary
					class="cursor-pointer text-[10px] tracking-wide text-stone-400 uppercase select-none"
				>
					Rodapé
				</summary>
				<div class="mt-2 grid grid-cols-3 gap-2">
					<input
						class={inputClass}
						type="text"
						placeholder="Esquerda"
						value={footer.left ?? ''}
						oninput={(e) =>
							updateFooter('left', (e.currentTarget as HTMLInputElement).value)}
					/>
					<input
						class={inputClass}
						type="text"
						placeholder="Centro"
						value={footer.center ?? ''}
						oninput={(e) =>
							updateFooter(
								'center',
								(e.currentTarget as HTMLInputElement).value,
							)}
					/>
					<input
						class={inputClass}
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
			</details>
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
</NodeViewWrapper>
