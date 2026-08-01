<script lang="ts">
	import type { NodeViewProps } from "@tiptap/core";
	import { NodeViewWrapper } from "svelte-tiptap";
	import { PAGE_PREVIEW_SCALE } from "../types";
	import {
		isFullyOutsidePage,
		normalizeFreeformGeom,
		normalizeFreeformKind,
	} from "../freeform/geometry";
	import {
		layoutFreeformText,
		toLocalLines,
		type PositionedLine,
	} from "../freeform/layoutText";
	import {
		collectImageRects,
		findFreeformPageAt,
	} from "../freeform/pageObstacles";
	import {
		FREEFORM_TEXT_FONT,
		FREEFORM_TEXT_LINE_HEIGHT,
		resolveCanvasFontFromCss,
	} from "../freeform/pretext";

	let {
		node,
		selected,
		updateAttributes,
		deleteNode,
		editor,
		getPos,
	}: NodeViewProps = $props();

	let editing = $state(false);
	let willDelete = $state(false);
	let textEl = $state<HTMLElement | null>(null);
	/** Bumps when any editor transaction may change sibling obstacles. */
	let layoutEpoch = $state(0);
	let wrapFont = $state(FREEFORM_TEXT_FONT);

	const kind = $derived(normalizeFreeformKind(node.attrs.kind));
	const geom = $derived(
		normalizeFreeformGeom({
			x: node.attrs.x,
			y: node.attrs.y,
			w: node.attrs.w,
			h: node.attrs.h,
			zIndex: node.attrs.zIndex,
		}),
	);
	const text = $derived(String(node.attrs.text ?? ""));
	const src = $derived(String(node.attrs.src ?? ""));
	const alt = $derived(String(node.attrs.alt ?? "Imagem"));

	type DragState = {
		kind: "move" | "resize";
		startX: number;
		startY: number;
		originX: number;
		originY: number;
		originW: number;
		originH: number;
	};

	let drag = $state<DragState | null>(null);

	/** Chrome must show on click/drag even before PM `selected` catches up. */
	const showChrome = $derived(
		selected || editing || willDelete || drag !== null,
	);

	function selectSelf() {
		const pos = typeof getPos === "function" ? getPos() : null;
		if (typeof pos === "number" && editor) {
			editor.commands.setNodeSelection(pos);
		}
	}

	function surfaceSize(): { w: number; h: number } {
		const pos = typeof getPos === "function" ? getPos() : null;
		if (typeof pos === "number" && editor) {
			const dom = editor.view.nodeDOM(pos);
			if (dom instanceof HTMLElement) {
				const surface = dom.closest(".page-content--freeform");
				if (surface instanceof HTMLElement) {
					return { w: surface.clientWidth, h: surface.clientHeight };
				}
			}
		}
		return { w: 794, h: 900 };
	}

	function resolveFont(): string {
		if (typeof window === "undefined") return FREEFORM_TEXT_FONT;
		const probe = textEl ?? document.body;
		if (!(probe instanceof HTMLElement)) return FREEFORM_TEXT_FONT;
		return resolveCanvasFontFromCss(getComputedStyle(probe));
	}

	const wrapLayout = $derived.by(() => {
		layoutEpoch;
		if (kind !== "text") {
			return {
				lines: [] as PositionedLine[],
				suggestedH: geom.h,
				lineHeight: FREEFORM_TEXT_LINE_HEIGHT,
				font: wrapFont,
			};
		}
		const pos = typeof getPos === "function" ? getPos() : null;
		const imageRects =
			typeof pos === "number" && editor
				? (() => {
						const page = findFreeformPageAt(editor.state.doc, pos);
						return page ? collectImageRects(page) : [];
					})()
				: [];
		const result = layoutFreeformText(
			text,
			{ x: geom.x, y: geom.y, w: geom.w, h: geom.h },
			imageRects,
			{ font: wrapFont },
		);
		return {
			...result,
			lines: toLocalLines(result.lines, geom.x, geom.y),
		};
	});

	$effect(() => {
		if (!editor || kind !== "text") return;
		const onTx = () => {
			layoutEpoch += 1;
		};
		editor.on("transaction", onTx);
		return () => {
			editor.off("transaction", onTx);
		};
	});

	$effect(() => {
		if (kind !== "text" || editing || drag) return;
		const nextH = wrapLayout.suggestedH;
		if (Math.abs(nextH - geom.h) >= 1) {
			updateAttributes({ h: nextH });
		}
	});

	function commitText() {
		if (!textEl) return;
		const next = textEl.innerText.replace(/\u00a0/g, " ").trimEnd();
		if (next !== text) updateAttributes({ text: next });
	}

	function exitEdit() {
		if (!editing) return;
		commitText();
		editing = false;
		queueMicrotask(() => {
			wrapFont = resolveFont();
			layoutEpoch += 1;
		});
	}

	function enterEdit(event: MouseEvent) {
		if (kind !== "text") return;
		event.preventDefault();
		event.stopPropagation();
		selectSelf();
		editing = true;
		queueMicrotask(() => {
			if (textEl) textEl.textContent = text;
			textEl?.focus();
			const sel = window.getSelection();
			if (!textEl || !sel) return;
			const range = document.createRange();
			range.selectNodeContents(textEl);
			range.collapse(false);
			sel.removeAllRanges();
			sel.addRange(range);
		});
	}

	$effect(() => {
		if (editing || kind !== "text") return;
		if (textEl) textEl.textContent = "";
	});

	$effect(() => {
		if (kind !== "text") return;
		queueMicrotask(() => {
			wrapFont = resolveFont();
		});
	});

	function onKeyDown(event: KeyboardEvent) {
		if (event.key === "Escape" && editing) {
			event.preventDefault();
			exitEdit();
		}
		// Never open flow slash commands from freeform text editing.
		if (editing && event.key === "/") {
			event.stopPropagation();
		}
	}

	function onPointerDownMove(event: PointerEvent) {
		if (editing) return;
		if (event.button !== 0) return;
		event.preventDefault();
		event.stopPropagation();
		selectSelf();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		drag = {
			kind: "move",
			startX: event.clientX,
			startY: event.clientY,
			originX: geom.x,
			originY: geom.y,
			originW: geom.w,
			originH: geom.h,
		};
	}

	function onPointerDownResize(event: PointerEvent) {
		if (editing) return;
		if (event.button !== 0) return;
		event.preventDefault();
		event.stopPropagation();
		selectSelf();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		drag = {
			kind: "resize",
			startX: event.clientX,
			startY: event.clientY,
			originX: geom.x,
			originY: geom.y,
			originW: geom.w,
			originH: geom.h,
		};
	}

	function onPointerMove(event: PointerEvent) {
		if (!drag) return;
		const dx = (event.clientX - drag.startX) / PAGE_PREVIEW_SCALE;
		const dy = (event.clientY - drag.startY) / PAGE_PREVIEW_SCALE;
		let next = { ...geom };
		if (drag.kind === "move") {
			next.x = drag.originX + dx;
			next.y = drag.originY + dy;
		} else {
			next.w = Math.max(40, drag.originW + dx);
			next.h = Math.max(32, drag.originH + dy);
		}
		const { w: pageW, h: pageH } = surfaceSize();
		willDelete = isFullyOutsidePage(
			next.x,
			next.y,
			next.w,
			next.h,
			pageW,
			pageH,
		);
		updateAttributes(next);
	}

	function onPointerUp() {
		if (!drag) return;
		const { w: pageW, h: pageH } = surfaceSize();
		const g = normalizeFreeformGeom({
			x: node.attrs.x,
			y: node.attrs.y,
			w: node.attrs.w,
			h: node.attrs.h,
			zIndex: node.attrs.zIndex,
		});
		drag = null;
		if (isFullyOutsidePage(g.x, g.y, g.w, g.h, pageW, pageH)) {
			deleteNode();
			return;
		}
		willDelete = false;
		if (kind === "text") {
			layoutEpoch += 1;
			queueMicrotask(() => {
				const page =
					typeof getPos === "function" && editor
						? findFreeformPageAt(editor.state.doc, getPos()!)
						: null;
				const images = page ? collectImageRects(page) : [];
				const laid = layoutFreeformText(
					String(node.attrs.text ?? ""),
					{
						x: Number(node.attrs.x),
						y: Number(node.attrs.y),
						w: Number(node.attrs.w),
						h: Number(node.attrs.h),
					},
					images,
					{ font: wrapFont },
				);
				if (Math.abs(laid.suggestedH - Number(node.attrs.h)) >= 1) {
					updateAttributes({ h: laid.suggestedH });
				}
			});
		}
	}

	$effect(() => {
		if (!editing) return;
		const onDocPointer = (event: PointerEvent) => {
			const pos = typeof getPos === "function" ? getPos() : null;
			if (typeof pos !== "number" || !editor) {
				exitEdit();
				return;
			}
			const dom = editor.view.nodeDOM(pos);
			const t = event.target;
			if (dom instanceof Node && t instanceof Node && dom.contains(t)) {
				return;
			}
			exitEdit();
		};
		document.addEventListener("pointerdown", onDocPointer, true);
		return () =>
			document.removeEventListener("pointerdown", onDocPointer, true);
	});
</script>

<NodeViewWrapper
	data-type="freeform-block"
	data-kind={kind}
	data-editing={editing ? "true" : "false"}
	class="freeform-block absolute select-none {willDelete
		? 'opacity-55'
		: ''} {editing ? 'cursor-text' : 'cursor-grab active:cursor-grabbing'}"
	style="left: {geom.x}px; top: {geom.y}px; width: {geom.w}px; height: {geom.h}px; z-index: {geom.zIndex};"
	onkeydown={onKeyDown}
	onpointerdown={onPointerDownMove}
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
	onpointercancel={onPointerUp}
	ondblclick={enterEdit}
>
	{#if showChrome}
		<div
			class="pointer-events-none absolute inset-0 z-[1] rounded-sm ring-2 {willDelete
				? 'ring-red-600'
				: 'ring-sky-500'}"
			contenteditable="false"
		></div>
	{/if}

	{#if kind === "image"}
		{#if src}
			<img
				{src}
				{alt}
				class="pointer-events-none h-full w-full rounded-sm object-contain"
				draggable="false"
			/>
		{:else}
			<div
				class="flex h-full w-full items-center justify-center rounded-sm bg-stone-200 text-xs text-stone-500"
			>
				Imagem
			</div>
		{/if}
	{:else if editing}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			bind:this={textEl}
			class="freeform-block__text relative z-[1] h-full overflow-hidden px-1 py-0.5 font-sans text-[15px] leading-snug text-stone-900 whitespace-pre-wrap break-words outline-none"
			contenteditable="true"
			role="textbox"
			tabindex={0}
			onblur={() => {
				if (editing) exitEdit();
			}}
		></div>
	{:else}
		<!-- Hidden probe for computed font (prepare must match CSS). -->
		<div
			bind:this={textEl}
			class="pointer-events-none absolute -left-[9999px] top-0 font-sans text-[15px] leading-snug"
			aria-hidden="true"
		></div>
		<div
			class="freeform-block__wrap relative z-[1] h-full w-full overflow-hidden font-sans text-[15px] leading-snug text-stone-900"
			contenteditable="false"
		>
			{#each wrapLayout.lines as line, i (i)}
				<span
					class="absolute whitespace-pre"
					style="left: {line.x}px; top: {line.y}px; line-height: {wrapLayout.lineHeight}px;"
				>
					{line.text}
				</span>
			{/each}
		</div>
	{/if}

	{#if showChrome && !editing}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="absolute right-0 bottom-0 z-[3] size-3.5 translate-x-1/2 translate-y-1/2 cursor-se-resize rounded-sm border-2 border-sky-500 bg-white shadow-sm"
			contenteditable="false"
			onpointerdown={onPointerDownResize}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerUp}
			role="presentation"
			aria-hidden="true"
		></div>
		{#if willDelete}
			<span
				class="pointer-events-none absolute -top-5 left-0 text-[10px] font-medium text-red-600"
				contenteditable="false"
			>
				fora → delete
			</span>
		{/if}
	{/if}
</NodeViewWrapper>
