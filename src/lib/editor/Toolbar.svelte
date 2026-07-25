<script lang="ts">
	import type { Editor } from 'svelte-tiptap';
	import Bold from 'lucide-svelte/icons/bold';
	import Italic from 'lucide-svelte/icons/italic';
	import Heading1 from 'lucide-svelte/icons/heading-1';
	import Heading2 from 'lucide-svelte/icons/heading-2';
	import Heading3 from 'lucide-svelte/icons/heading-3';
	import Pilcrow from 'lucide-svelte/icons/pilcrow';
	import List from 'lucide-svelte/icons/list';
	import ListOrdered from 'lucide-svelte/icons/list-ordered';
	import ImageIcon from 'lucide-svelte/icons/image';
	import ClipboardList from 'lucide-svelte/icons/clipboard-list';
	import Lightbulb from 'lucide-svelte/icons/lightbulb';
	import BookOpenText from 'lucide-svelte/icons/book-open-text';
	import BookA from 'lucide-svelte/icons/book-a';
	import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
	import Target from 'lucide-svelte/icons/target';
	import FilePlus from 'lucide-svelte/icons/file-plus';
	import Plus from 'lucide-svelte/icons/plus';
	import ChevronDown from 'lucide-svelte/icons/chevron-down';
	import { CALLOUT_LABELS, type CalloutVariant } from './types';

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();

	let insertOpen = $state(false);
	let insertRoot: HTMLDivElement | undefined = $state();

	const iconBtn =
		'inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 disabled:opacity-40';
	const iconBtnActive =
		'bg-stone-900 text-white hover:bg-stone-800 hover:text-white';

	const calloutMeta: Record<
		CalloutVariant,
		{ icon: typeof Lightbulb; hint: string }
	> = {
		objetivo: { icon: Target, hint: 'Metas da seção' },
		conceituacao: { icon: BookOpenText, hint: 'Definição / conceito' },
		glossario: { icon: BookA, hint: 'Vocabulário' },
		atencao: { icon: TriangleAlert, hint: 'Alerta ao aluno' },
		dica: { icon: Lightbulb, hint: 'Orientação rápida' },
	};

	function insertCallout(variant: CalloutVariant) {
		editor
			.chain()
			.focus()
			.insertContent({
				type: 'callout',
				attrs: { variant },
				content: [{ type: 'paragraph' }],
			})
			.run();
		insertOpen = false;
	}

	function insertFigure() {
		editor
			.chain()
			.focus()
			.insertContent({
				type: 'figure',
				attrs: { src: '', alt: '', caption: '' },
			})
			.run();
		insertOpen = false;
	}

	function insertActivityBlock() {
		editor
			.chain()
			.focus()
			.insertContent({
				type: 'activityBlock',
				attrs: {
					title: 'Agora é com você',
					items: [
						{
							id: crypto.randomUUID(),
							type: 'open',
							label: '',
							lines: 2,
						},
					],
				},
				content: [{ type: 'paragraph' }],
			})
			.run();
		insertOpen = false;
	}

	function onWindowPointerDown(event: PointerEvent) {
		if (!insertOpen || !insertRoot) return;
		const target = event.target as Node | null;
		if (target && insertRoot.contains(target)) return;
		insertOpen = false;
	}
</script>

<svelte:window onpointerdown={onWindowPointerDown} />

<div
	class="flex flex-wrap items-center gap-2 py-2.5"
	data-revision={revision}
>
	<!-- Texto -->
	<section
		class="flex items-center gap-0.5 rounded-xl border border-stone-200/80 bg-stone-50/80 p-1 shadow-sm"
		aria-label="Formatação de texto"
	>
		<span
			class="hidden px-2 text-[10px] font-semibold tracking-wider text-stone-400 uppercase sm:inline"
		>
			Texto
		</span>
		<button
			type="button"
			class="{iconBtn} {editor.isActive('heading', { level: 1 })
				? iconBtnActive
				: ''}"
			title="Título H1"
			onclick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
		>
			<Heading1 size={16} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="{iconBtn} {editor.isActive('heading', { level: 2 })
				? iconBtnActive
				: ''}"
			title="Título H2"
			onclick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
		>
			<Heading2 size={16} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="{iconBtn} {editor.isActive('heading', { level: 3 })
				? iconBtnActive
				: ''}"
			title="Título H3"
			onclick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
		>
			<Heading3 size={16} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="{iconBtn} {editor.isActive('paragraph') ? iconBtnActive : ''}"
			title="Parágrafo"
			onclick={() => editor.chain().focus().setParagraph().run()}
		>
			<Pilcrow size={16} strokeWidth={2} />
		</button>

		<div class="mx-0.5 h-5 w-px bg-stone-200"></div>

		<button
			type="button"
			class="{iconBtn} {editor.isActive('bold') ? iconBtnActive : ''}"
			title="Negrito"
			onclick={() => editor.chain().focus().toggleBold().run()}
		>
			<Bold size={16} strokeWidth={2.25} />
		</button>
		<button
			type="button"
			class="{iconBtn} {editor.isActive('italic') ? iconBtnActive : ''}"
			title="Itálico"
			onclick={() => editor.chain().focus().toggleItalic().run()}
		>
			<Italic size={16} strokeWidth={2} />
		</button>

		<div class="mx-0.5 h-5 w-px bg-stone-200"></div>

		<button
			type="button"
			class="{iconBtn} {editor.isActive('bulletList') ? iconBtnActive : ''}"
			title="Lista com marcadores"
			onclick={() => editor.chain().focus().toggleBulletList().run()}
		>
			<List size={16} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="{iconBtn} {editor.isActive('orderedList') ? iconBtnActive : ''}"
			title="Lista numerada"
			onclick={() => editor.chain().focus().toggleOrderedList().run()}
		>
			<ListOrdered size={16} strokeWidth={2} />
		</button>
	</section>

	<!-- Inserir -->
	<div class="relative" bind:this={insertRoot}>
		<button
			type="button"
			class="inline-flex h-10 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium text-stone-700 shadow-sm transition-colors hover:border-stone-300 hover:bg-stone-50"
			aria-haspopup="menu"
			aria-expanded={insertOpen}
			onclick={() => {
				insertOpen = !insertOpen;
			}}
		>
			<Plus size={16} strokeWidth={2.25} />
			<span>Inserir</span>
			<ChevronDown
				size={14}
				strokeWidth={2}
				class="text-stone-400 transition-transform {insertOpen
					? 'rotate-180'
					: ''}"
			/>
		</button>

		{#if insertOpen}
			<div
				class="absolute top-[calc(100%+0.35rem)] left-0 z-40 w-72 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl ring-1 ring-black/5"
				role="menu"
			>
				<div class="border-b border-stone-100 px-3 py-2">
					<p class="text-[10px] font-semibold tracking-wider text-stone-400 uppercase">
						Blocos pedagógicos
					</p>
				</div>
				<div class="p-1.5">
					{#each Object.entries(CALLOUT_LABELS) as [variant, label] (variant)}
						{@const meta = calloutMeta[variant as CalloutVariant]}
						{@const Icon = meta.icon}
						<button
							type="button"
							class="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-stone-50"
							role="menuitem"
							onclick={() => insertCallout(variant as CalloutVariant)}
						>
							<span
								class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-600"
							>
								<Icon size={16} strokeWidth={2} />
							</span>
							<span class="min-w-0">
								<span class="block text-sm font-medium text-stone-800"
									>{label}</span
								>
								<span class="block text-xs text-stone-500">{meta.hint}</span>
							</span>
						</button>
					{/each}
				</div>
				<div class="border-t border-stone-100 p-1.5">
					<button
						type="button"
						class="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-stone-50"
						role="menuitem"
						onclick={insertFigure}
					>
						<span
							class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-600"
						>
							<ImageIcon size={16} strokeWidth={2} />
						</span>
						<span class="min-w-0">
							<span class="block text-sm font-medium text-stone-800">Figura</span>
							<span class="block text-xs text-stone-500"
								>Imagem com legenda e alt</span
							>
						</span>
					</button>
					<button
						type="button"
						class="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-stone-50"
						role="menuitem"
						onclick={insertActivityBlock}
					>
						<span
							class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-600"
						>
							<ClipboardList size={16} strokeWidth={2} />
						</span>
						<span class="min-w-0">
							<span class="block text-sm font-medium text-stone-800"
								>Atividade</span
							>
							<span class="block text-xs text-stone-500"
								>Enunciado e itens abertos</span
							>
						</span>
					</button>
				</div>
			</div>
		{/if}
	</div>

	<!-- Página -->
	<button
		type="button"
		class="inline-flex h-10 items-center gap-2 rounded-xl bg-stone-900 px-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-stone-800"
		onclick={() => editor.chain().focus().insertPage().run()}
	>
		<FilePlus size={16} strokeWidth={2} />
		<span>Nova página</span>
	</button>
</div>
