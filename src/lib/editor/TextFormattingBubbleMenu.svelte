<script lang="ts">
	import Bold from "lucide-svelte/icons/bold";
	import Code from "lucide-svelte/icons/code";
	import Italic from "lucide-svelte/icons/italic";
	import Strikethrough from "lucide-svelte/icons/strikethrough";
	import { NodeSelection } from "@tiptap/pm/state";
	import { BubbleMenu, type Editor } from "svelte-tiptap";

	let { editor, revision = 0 }: { editor: Editor; revision?: number } =
		$props();

	const isBold = $derived.by(() => {
		void revision;
		return editor.isActive("bold");
	});
	const isItalic = $derived.by(() => {
		void revision;
		return editor.isActive("italic");
	});
	const isStrike = $derived.by(() => {
		void revision;
		return editor.isActive("strike");
	});
	const isCode = $derived.by(() => {
		void revision;
		return editor.isActive("code");
	});

	const buttonClass =
		"inline-flex h-7 w-7 items-center justify-center rounded-md text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 aria-pressed:bg-stone-200 aria-pressed:text-stone-900";
</script>

<BubbleMenu
	{editor}
	pluginKey="textFormattingBubbleMenu"
	updateDelay={100}
	class="z-50 flex items-center gap-0.5 rounded-lg border border-stone-200 bg-white p-1 shadow-md"
	shouldShow={({ editor: ed, state }) => {
		const { selection } = state;
		if (selection.empty) return false;
		if (!ed.isEditable) return false;
		if (selection instanceof NodeSelection) return false;
		return true;
	}}
	options={{ placement: "top", offset: 8, flip: true, shift: true }}
>
	<button
		type="button"
		class={buttonClass}
		aria-label="Negrito"
		aria-pressed={isBold}
		onclick={() => editor.chain().focus().toggleBold().run()}
	>
		<Bold size={14} strokeWidth={2} />
	</button>
	<button
		type="button"
		class={buttonClass}
		aria-label="Itálico"
		aria-pressed={isItalic}
		onclick={() => editor.chain().focus().toggleItalic().run()}
	>
		<Italic size={14} strokeWidth={2} />
	</button>
	<button
		type="button"
		class={buttonClass}
		aria-label="Tachado"
		aria-pressed={isStrike}
		onclick={() => editor.chain().focus().toggleStrike().run()}
	>
		<Strikethrough size={14} strokeWidth={2} />
	</button>
	<span class="mx-0.5 h-4 w-px bg-stone-200" aria-hidden="true"></span>
	<button
		type="button"
		class={buttonClass}
		aria-label="Código"
		aria-pressed={isCode}
		onclick={() => editor.chain().focus().toggleCode().run()}
	>
		<Code size={14} strokeWidth={2} />
	</button>
</BubbleMenu>
