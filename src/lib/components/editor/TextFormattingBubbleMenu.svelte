<script lang="ts">
	import Bold from "@lucide/svelte/icons/bold";
	import Code from "@lucide/svelte/icons/code";
	import Italic from "@lucide/svelte/icons/italic";
	import Strikethrough from "@lucide/svelte/icons/strikethrough";
	import { NodeSelection } from "@tiptap/pm/state";
	import { BubbleMenu, type Editor } from "svelte-tiptap";
	import { Separator } from "$lib/components/ui/separator";
	import { Toggle } from "$lib/components/ui/toggle";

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

	/** Keep text selection when interacting with the floating toolbar. */
	function keepSelection(event: PointerEvent) {
		event.preventDefault();
	}
</script>

<BubbleMenu
	{editor}
	pluginKey="textFormattingBubbleMenu"
	updateDelay={100}
	class="bg-popover z-50 flex items-center gap-0.5 rounded-lg border border-border p-1 shadow-sm"
	shouldShow={({ editor: ed, state }) => {
		const { selection } = state;
		if (selection.empty) return false;
		if (!ed.isEditable) return false;
		if (selection instanceof NodeSelection) return false;
		return true;
	}}
	options={{ placement: "top", offset: 8, flip: true, shift: true }}
>
	<Toggle
		size="sm"
		class="min-h-9 min-w-9"
		pressed={isBold}
		aria-label="Negrito"
		onpointerdown={keepSelection}
		onPressedChange={(next) => {
			if (next) editor.chain().focus().setBold().run();
			else editor.chain().focus().unsetBold().run();
		}}
	>
		<Bold class="size-3.5" />
	</Toggle>
	<Toggle
		size="sm"
		class="min-h-9 min-w-9"
		pressed={isItalic}
		aria-label="Itálico"
		onpointerdown={keepSelection}
		onPressedChange={(next) => {
			if (next) editor.chain().focus().setItalic().run();
			else editor.chain().focus().unsetItalic().run();
		}}
	>
		<Italic class="size-3.5" />
	</Toggle>
	<Toggle
		size="sm"
		class="min-h-9 min-w-9"
		pressed={isStrike}
		aria-label="Tachado"
		onpointerdown={keepSelection}
		onPressedChange={(next) => {
			if (next) editor.chain().focus().setStrike().run();
			else editor.chain().focus().unsetStrike().run();
		}}
	>
		<Strikethrough class="size-3.5" />
	</Toggle>
	<Separator orientation="vertical" class="mx-0.5! h-6!" />
	<Toggle
		size="sm"
		class="min-h-9 min-w-9"
		pressed={isCode}
		aria-label="Código"
		onpointerdown={keepSelection}
		onPressedChange={(next) => {
			if (next) editor.chain().focus().setCode().run();
			else editor.chain().focus().unsetCode().run();
		}}
	>
		<Code class="size-3.5" />
	</Toggle>
</BubbleMenu>
