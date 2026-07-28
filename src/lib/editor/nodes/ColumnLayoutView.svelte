<script lang="ts">
	import type { NodeViewProps } from '@tiptap/core';
	import { NodeViewContent, NodeViewWrapper } from 'svelte-tiptap';
	import {
		applyGutterDelta,
		normalizeWidths,
		widthsToGridTemplate,
	} from '../utils/columnWidths';

	let { node, updateAttributes }: NodeViewProps = $props();

	type DragState = {
		gutterIndex: number;
		startX: number;
		startWidths: number[];
		containerWidth: number;
	};

	let drag = $state<DragState | null>(null);
	let previewWidths = $state<number[] | null>(null);

	const columnCount = $derived(
		node.childCount === 2 || node.childCount === 3
			? node.childCount
			: node.attrs.columns === 3
				? 3
				: 2,
	);

	const committedWidths = $derived(
		normalizeWidths(node.attrs.widths, columnCount),
	);

	const activeWidths = $derived(previewWidths ?? committedWidths);

	const gridTemplate = $derived(widthsToGridTemplate(activeWidths));

	const gutterIndexes = $derived(
		Array.from({ length: Math.max(0, columnCount - 1) }, (_, i) => i),
	);

	function gutterLeftPercent(gutterIndex: number): string {
		let sum = 0;
		for (let i = 0; i <= gutterIndex; i++) {
			sum += activeWidths[i] ?? 0;
		}
		return `${sum * 100}%`;
	}

	function clearDrag() {
		drag = null;
		previewWidths = null;
	}

	function startDrag(e: PointerEvent, gutterIndex: number) {
		if (e.button !== 0) return;
		e.preventDefault();
		e.stopPropagation();

		const handle = e.currentTarget as HTMLElement;
		const wrap = handle.closest('.editor-column-layout-wrap');
		const layout = (wrap?.querySelector(
			'.editor-column-layout > div',
		) ?? wrap?.querySelector('.editor-column-layout')) as HTMLElement | null;
		const containerWidth = layout?.getBoundingClientRect().width ?? 0;
		if (containerWidth <= 0) return;

		handle.setPointerCapture(e.pointerId);

		const startWidths = [...committedWidths];
		drag = {
			gutterIndex,
			startX: e.clientX,
			startWidths,
			containerWidth,
		};
		previewWidths = startWidths;
	}

	function onPointerMove(e: PointerEvent) {
		if (!drag) return;
		const deltaFraction = (e.clientX - drag.startX) / drag.containerWidth;
		previewWidths = applyGutterDelta(
			drag.startWidths,
			drag.gutterIndex,
			deltaFraction,
		);
	}

	function onPointerUp() {
		if (!drag || !previewWidths) {
			clearDrag();
			return;
		}
		updateAttributes({
			widths: [...previewWidths],
			columns: previewWidths.length,
			resizable: true,
		});
		clearDrag();
	}

	function onPointerCancel() {
		clearDrag();
	}

	function onKeyDown(e: KeyboardEvent) {
		if (!drag) return;
		if (e.key === 'Escape') {
			e.preventDefault();
			clearDrag();
		}
	}
</script>

<svelte:window
	onpointermove={drag ? onPointerMove : undefined}
	onpointerup={drag ? onPointerUp : undefined}
	onpointercancel={drag ? onPointerCancel : undefined}
	onkeydown={drag ? onKeyDown : undefined}
/>

<NodeViewWrapper
	class="editor-column-layout-wrap editor-column-layout-wrap--resizable relative w-full"
	data-resizable="true"
	style="--column-grid-template: {gridTemplate}"
>
	<!--
		svelte-tiptap mounts ProseMirror contentDOM as a child *inside*
		[data-node-view-content]. Grid must target that inner div (see layout.css).
	-->
	<NodeViewContent class="editor-column-layout" />
	{#each gutterIndexes as gutterIndex (gutterIndex)}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			class="editor-column-gutter"
			class:is-dragging={drag?.gutterIndex === gutterIndex}
			style="left: {gutterLeftPercent(gutterIndex)}"
			role="separator"
			aria-orientation="vertical"
			aria-label="Redimensionar colunas"
			tabindex="0"
			contenteditable="false"
			onpointerdown={(e) => startDrag(e, gutterIndex)}
		></div>
	{/each}
</NodeViewWrapper>
