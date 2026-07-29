<script lang="ts">
	import type { Editor } from "svelte-tiptap";
	import DiagramacaoPanel from "./DiagramacaoPanel.svelte";
	import type { ColumnCount, MarginMm, TypographyScale } from "$lib/editor/types";
	import {
		getDocumentPageDefaults,
		resolvePageSettings,
	} from "$lib/editor/utils/pageLayout";

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();

	const defaults = $derived.by(() => {
		void revision;
		return getDocumentPageDefaults(editor);
	});

	const resolved = $derived(
		resolvePageSettings({ layout: defaults.layout }, defaults),
	);

	const diagramValue = $derived({
		columns: resolved.layout.columns,
		marginMm: resolved.marginMm,
		typography: resolved.typography,
	});

	function setColumns(columns: ColumnCount) {
		editor.chain().setPageLayout({ columns }, { scope: "global" }).run();
	}

	function setMarginMm(marginMm: MarginMm) {
		editor.chain().setPageMargins(marginMm, { scope: "global" }).run();
	}

	function setTypography(typography: TypographyScale) {
		editor.chain().setPageTypography(typography, { scope: "global" }).run();
	}
</script>

<DiagramacaoPanel
	value={diagramValue}
	mode="global"
	showHeader={false}
	onColumnsChange={setColumns}
	onMarginMmChange={setMarginMm}
	onTypographyChange={setTypography}
/>
