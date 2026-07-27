<script lang="ts">
	import Bold from 'lucide-svelte/icons/bold';
	import BookA from 'lucide-svelte/icons/book-a';
	import BookOpenText from 'lucide-svelte/icons/book-open-text';
	import ChevronDown from 'lucide-svelte/icons/chevron-down';
	import ClipboardList from 'lucide-svelte/icons/clipboard-list';
	import Columns2 from 'lucide-svelte/icons/columns-2';
	import Columns3 from 'lucide-svelte/icons/columns-3';
	import FilePlus from 'lucide-svelte/icons/file-plus';
	import Heading1 from 'lucide-svelte/icons/heading-1';
	import Heading2 from 'lucide-svelte/icons/heading-2';
	import Heading3 from 'lucide-svelte/icons/heading-3';
	import ImageIcon from 'lucide-svelte/icons/image';
	import Italic from 'lucide-svelte/icons/italic';
	import Lightbulb from 'lucide-svelte/icons/lightbulb';
	import List from 'lucide-svelte/icons/list';
	import ListOrdered from 'lucide-svelte/icons/list-ordered';
	import PanelLeft from 'lucide-svelte/icons/panel-left';
	import Pilcrow from 'lucide-svelte/icons/pilcrow';
	import Plus from 'lucide-svelte/icons/plus';
	import Square from 'lucide-svelte/icons/square';
	import Target from 'lucide-svelte/icons/target';
	import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
	import type { Editor } from 'svelte-tiptap';
	import {
		CALLOUT_LABELS,
		type CalloutVariant,
		COLUMN_COUNTS,
		type ColumnCount,
		LAYOUT_APPLY_SCOPE_LABELS,
		LAYOUT_APPLY_SCOPES,
		type LayoutApplyScope,
		MARGIN_PRESET_LABELS,
		MARGIN_PRESETS,
		type MarginPreset,
		SPACING_PRESET_LABELS,
		SPACING_PRESETS,
		type SpacingPreset,
	} from './types';
	import { getToolbarLayout } from './utils/pageLayout';

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();

	let insertOpen = $state(false);
	let insertRoot: HTMLDivElement | undefined = $state();
	let layoutScope = $state<LayoutApplyScope>('page');

	const iconBtn =
		'inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 disabled:opacity-40';
	const iconBtnActive =
		'bg-stone-900 text-white hover:bg-stone-800 hover:text-white';

	const selectClass =
		'h-8 rounded-md border border-stone-200 bg-white px-2 text-xs text-stone-700 outline-none hover:border-stone-300 focus:border-stone-400';

	const scopeRadioClass =
		'inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-stone-600 transition-colors has-[:checked]:bg-stone-900 has-[:checked]:text-white';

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

	const pageLayout = $derived.by(() => {
		void revision;
		return getToolbarLayout(editor, layoutScope);
	});

	/** TipTap isActive() is not reactive — re-read on each editor revision. */
	const textActive = $derived.by(() => {
		void revision;
		return {
			h1: editor.isActive('heading', { level: 1 }),
			h2: editor.isActive('heading', { level: 2 }),
			h3: editor.isActive('heading', { level: 3 }),
			paragraph: editor.isActive('paragraph'),
			bold: editor.isActive('bold'),
			italic: editor.isActive('italic'),
			bulletList: editor.isActive('bulletList'),
			orderedList: editor.isActive('orderedList'),
		};
	});

	const columnIcons: Record<ColumnCount, typeof Square> = {
		1: Square,
		2: Columns2,
		3: Columns3,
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

	function insertAsideLayout() {
		editor.chain().focus().insertAsideLayout().run();
		insertOpen = false;
	}

	function setColumns(columns: ColumnCount) {
		editor.chain().focus().setPageLayout({ columns }, { scope: layoutScope }).run();
	}

	function setMarginPreset(marginPreset: MarginPreset) {
		editor
			.chain()
			.focus()
			.setPageLayout({ marginPreset }, { scope: layoutScope })
			.run();
	}

	function setSpacingPreset(spacingPreset: SpacingPreset) {
		editor
			.chain()
			.focus()
			.setPageLayout({ spacingPreset }, { scope: layoutScope })
			.run();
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
			class="{iconBtn} {textActive.h1 ? iconBtnActive : ''}"
			title="Título H1"
			onclick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
		>
			<Heading1 size={16} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="{iconBtn} {textActive.h2 ? iconBtnActive : ''}"
			title="Título H2"
			onclick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
		>
			<Heading2 size={16} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="{iconBtn} {textActive.h3 ? iconBtnActive : ''}"
			title="Título H3"
			onclick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
		>
			<Heading3 size={16} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="{iconBtn} {textActive.paragraph ? iconBtnActive : ''}"
			title="Parágrafo"
			onclick={() => editor.chain().focus().setParagraph().run()}
		>
			<Pilcrow size={16} strokeWidth={2} />
		</button>

		<div class="mx-0.5 h-5 w-px bg-stone-200"></div>

		<button
			type="button"
			class="{iconBtn} {textActive.bold ? iconBtnActive : ''}"
			title="Negrito"
			onclick={() => editor.chain().focus().toggleBold().run()}
		>
			<Bold size={16} strokeWidth={2.25} />
		</button>
		<button
			type="button"
			class="{iconBtn} {textActive.italic ? iconBtnActive : ''}"
			title="Itálico"
			onclick={() => editor.chain().focus().toggleItalic().run()}
		>
			<Italic size={16} strokeWidth={2} />
		</button>

		<div class="mx-0.5 h-5 w-px bg-stone-200"></div>

		<button
			type="button"
			class="{iconBtn} {textActive.bulletList ? iconBtnActive : ''}"
			title="Lista com marcadores"
			onclick={() => editor.chain().focus().toggleBulletList().run()}
		>
			<List size={16} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="{iconBtn} {textActive.orderedList ? iconBtnActive : ''}"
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
					<button
						type="button"
						class="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-stone-50"
						role="menuitem"
						onclick={insertAsideLayout}
					>
						<span
							class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-600"
						>
							<PanelLeft size={16} strokeWidth={2} />
						</span>
						<span class="min-w-0">
							<span class="block text-sm font-medium text-stone-800"
								>Seção com lateral</span
							>
							<span class="block text-xs text-stone-500"
								>Coluna curta ao lado do fluxo principal</span
							>
						</span>
					</button>
				</div>
			</div>
		{/if}
	</div>

	<!-- Diagramação -->
	<section
		class="flex flex-wrap items-center gap-1.5 rounded-xl border border-stone-200/80 bg-stone-50/80 p-1 shadow-sm"
		aria-label="Diagramação"
	>
		<span
			class="hidden px-2 text-[10px] font-semibold tracking-wider text-stone-400 uppercase sm:inline"
		>
			Diagramação
		</span>

		<fieldset
			class="m-0 flex items-center gap-0.5 rounded-lg border border-stone-200/60 bg-white p-0.5"
		>
			<legend class="sr-only">Escopo da diagramação</legend>
			{#each LAYOUT_APPLY_SCOPES as scope (scope)}
				<label class={scopeRadioClass}>
					<input
						class="sr-only"
						type="radio"
						name="diagram-layout-scope"
						value={scope}
						checked={layoutScope === scope}
						onchange={() => {
							layoutScope = scope;
						}}
					/>
					<span>{LAYOUT_APPLY_SCOPE_LABELS[scope]}</span>
				</label>
			{/each}
		</fieldset>

		<div class="mx-0.5 hidden h-5 w-px bg-stone-200 sm:block"></div>

		<fieldset
			class="m-0 flex items-center gap-0.5 rounded-lg border border-stone-200/60 bg-white p-0.5"
		>
			<legend class="sr-only">Colunas</legend>
			{#each COLUMN_COUNTS as count (count)}
				{@const Icon = columnIcons[count]}
				<button
					type="button"
					class="{iconBtn} {pageLayout.columns === count ? iconBtnActive : ''}"
					title="{count} coluna{count > 1 ? 's' : ''}"
					aria-pressed={pageLayout.columns === count}
					onclick={() => setColumns(count)}
				>
					<Icon size={16} strokeWidth={2} />
				</button>
			{/each}
		</fieldset>

		<div class="mx-0.5 hidden h-5 w-px bg-stone-200 sm:block"></div>

		<label class="flex items-center gap-1.5 px-1">
			<span class="hidden text-[10px] text-stone-400 uppercase md:inline"
				>Margens</span
			>
			<select
				class={selectClass}
				aria-label="Preset de margens"
				value={pageLayout.marginPreset}
				onchange={(e) =>
					setMarginPreset(
						(e.currentTarget as HTMLSelectElement).value as MarginPreset,
					)}
			>
				{#each MARGIN_PRESETS as preset (preset)}
					<option value={preset}>{MARGIN_PRESET_LABELS[preset]}</option>
				{/each}
			</select>
		</label>

		<label class="flex items-center gap-1.5 px-1">
			<span class="hidden text-[10px] text-stone-400 uppercase md:inline"
				>Espaçamento</span
			>
			<select
				class={selectClass}
				aria-label="Preset de espaçamento"
				value={pageLayout.spacingPreset}
				onchange={(e) =>
					setSpacingPreset(
						(e.currentTarget as HTMLSelectElement).value as SpacingPreset,
					)}
			>
				{#each SPACING_PRESETS as preset (preset)}
					<option value={preset}>{SPACING_PRESET_LABELS[preset]}</option>
				{/each}
			</select>
		</label>
	</section>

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
