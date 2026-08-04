<script lang="ts">
	import type { NodeViewProps } from "@tiptap/core";
	import { NodeViewWrapper } from "svelte-tiptap";
	import FreeformTextToolbar from "$lib/components/editor/FreeformTextToolbar.svelte";
	import { PAGE_PREVIEW_SCALE } from "../types";
	import {
		isRotatedFullyOutsidePage,
		normalizeFreeformGeom,
		normalizeFreeformKind,
		normalizeFreeformTypography,
		normalizeRotation,
		screenDeltaToLocal,
		snapRotation,
		type FreeformTypography,
	} from "../freeform/geometry";
	import {
		layoutFreeformText,
		toLocalLines,
		type PositionedLine,
	} from "../freeform/layoutText";
	import {
		collectImageObstacles,
		findFreeformPageAt,
		type ImageObstacle,
	} from "../freeform/pageObstacles";
	import {
		fontFromTypography,
		lineHeightFromFontSize,
	} from "../freeform/pretext";
	import {
		HANDLE_CLASS,
		RESIZE_HANDLES,
		applyResizeHandle,
		type ResizeHandleId,
	} from "../freeform/resizeHandles";
	import { getWrapHull, type Point } from "../freeform/wrapHull";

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
	let layoutEpoch = $state(0);
	/** src → normalized hull points */
	let hullBySrc = $state<Record<string, Point[]>>({});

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
	const rotation = $derived(normalizeRotation(node.attrs.rotation));
	const typography = $derived(
		normalizeFreeformTypography({
			fontFamily: node.attrs.fontFamily,
			fontSize: node.attrs.fontSize,
			color: node.attrs.color,
			textAlign: node.attrs.textAlign,
			fontWeight: node.attrs.fontWeight,
			fontStyle: node.attrs.fontStyle,
		}),
	);
	const wrapFont = $derived(fontFromTypography(typography));
	const wrapLineHeight = $derived(lineHeightFromFontSize(typography.fontSize));
	const text = $derived(String(node.attrs.text ?? ""));
	const src = $derived(String(node.attrs.src ?? ""));
	const alt = $derived(String(node.attrs.alt ?? "Imagem"));

	type DragState =
		| {
				kind: "move";
				startX: number;
				startY: number;
				originX: number;
				originY: number;
				originW: number;
				originH: number;
				originRotation: number;
		  }
		| {
				kind: "resize";
				handle: ResizeHandleId;
				startX: number;
				startY: number;
				originX: number;
				originY: number;
				originW: number;
				originH: number;
				originRotation: number;
		  }
		| {
				kind: "rotate";
				startAngle: number;
				originRotation: number;
				centerClientX: number;
				centerClientY: number;
		  };

	let drag = $state<DragState | null>(null);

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

	function currentObstacles(): ImageObstacle[] {
		const pos = typeof getPos === "function" ? getPos() : null;
		if (typeof pos !== "number" || !editor) return [];
		const page = findFreeformPageAt(editor.state.doc, pos);
		if (!page) return [];
		return collectImageObstacles(page).map((o) => ({
			...o,
			hullNorm: hullBySrc[o.src] ?? null,
		}));
	}

	const wrapLayout = $derived.by(() => {
		layoutEpoch;
		hullBySrc;
		if (kind !== "text") {
			return {
				lines: [] as PositionedLine[],
				suggestedH: geom.h,
				lineHeight: wrapLineHeight,
				font: wrapFont,
			};
		}
		const result = layoutFreeformText(
			text,
			{ x: geom.x, y: geom.y, w: geom.w, h: geom.h },
			currentObstacles(),
			{
				font: wrapFont,
				lineHeight: wrapLineHeight,
				textAlign: typography.textAlign,
			},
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

	/** Load hulls for image srcs on the page (async). */
	$effect(() => {
		layoutEpoch;
		if (kind !== "text" && kind !== "image") return;
		const pos = typeof getPos === "function" ? getPos() : null;
		if (typeof pos !== "number" || !editor) return;
		const page = findFreeformPageAt(editor.state.doc, pos);
		if (!page) return;
		const obstacles = collectImageObstacles(page);
		for (const obs of obstacles) {
			if (!obs.src || hullBySrc[obs.src]) continue;
			void getWrapHull(obs.src)
				.then((points) => {
					hullBySrc = { ...hullBySrc, [obs.src]: points };
					layoutEpoch += 1;
				})
				.catch(() => {
					/* keep rect fallback */
				});
		}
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

	function onKeyDown(event: KeyboardEvent) {
		if (event.key === "Escape" && editing) {
			event.preventDefault();
			exitEdit();
		}
		if (editing && event.key === "/") {
			event.stopPropagation();
		}
	}

	function onPointerDownMove(event: PointerEvent) {
		if (editing) return;
		if (event.button !== 0) return;
		const t = event.target;
		if (
			t instanceof HTMLElement &&
			(t.closest("[data-resize-handle]") ||
				t.closest("[data-rotate-handle]") ||
				t.closest(".freeform-text-toolbar"))
		) {
			return;
		}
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
			originRotation: rotation,
		};
	}

	function onPointerDownResize(event: PointerEvent, handle: ResizeHandleId) {
		if (editing) return;
		if (event.button !== 0) return;
		event.preventDefault();
		event.stopPropagation();
		selectSelf();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		drag = {
			kind: "resize",
			handle,
			startX: event.clientX,
			startY: event.clientY,
			originX: geom.x,
			originY: geom.y,
			originW: geom.w,
			originH: geom.h,
			originRotation: rotation,
		};
	}

	function onPointerDownRotate(event: PointerEvent) {
		if (editing) return;
		if (event.button !== 0) return;
		event.preventDefault();
		event.stopPropagation();
		selectSelf();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		const pos = typeof getPos === "function" ? getPos() : null;
		const dom =
			typeof pos === "number" && editor ? editor.view.nodeDOM(pos) : null;
		const rect =
			dom instanceof HTMLElement
				? dom.getBoundingClientRect()
				: {
						left: event.clientX,
						top: event.clientY,
						width: 0,
						height: 0,
					};
		const centerClientX = rect.left + rect.width / 2;
		const centerClientY = rect.top + rect.height / 2;
		const startAngle =
			(Math.atan2(
				event.clientY - centerClientY,
				event.clientX - centerClientX,
			) *
				180) /
			Math.PI;
		drag = {
			kind: "rotate",
			startAngle,
			originRotation: rotation,
			centerClientX,
			centerClientY,
		};
	}

	function onPointerMove(event: PointerEvent) {
		if (!drag) return;
		const { w: pageW, h: pageH } = surfaceSize();

		if (drag.kind === "move") {
			const dx = (event.clientX - drag.startX) / PAGE_PREVIEW_SCALE;
			const dy = (event.clientY - drag.startY) / PAGE_PREVIEW_SCALE;
			const next = {
				x: drag.originX + dx,
				y: drag.originY + dy,
				w: drag.originW,
				h: drag.originH,
				zIndex: geom.zIndex,
			};
			willDelete = isRotatedFullyOutsidePage(
				next.x,
				next.y,
				next.w,
				next.h,
				drag.originRotation,
				pageW,
				pageH,
			);
			updateAttributes(next);
			return;
		}

		if (drag.kind === "resize") {
			const rawDx = (event.clientX - drag.startX) / PAGE_PREVIEW_SCALE;
			const rawDy = (event.clientY - drag.startY) / PAGE_PREVIEW_SCALE;
			const local = screenDeltaToLocal(rawDx, rawDy, drag.originRotation);
			const next = applyResizeHandle(
				{
					x: drag.originX,
					y: drag.originY,
					w: drag.originW,
					h: drag.originH,
					zIndex: geom.zIndex,
				},
				drag.handle,
				local.dx,
				local.dy,
			);
			willDelete = isRotatedFullyOutsidePage(
				next.x,
				next.y,
				next.w,
				next.h,
				drag.originRotation,
				pageW,
				pageH,
			);
			updateAttributes(next);
			return;
		}

		if (drag.kind === "rotate") {
			const angle =
				(Math.atan2(
					event.clientY - drag.centerClientY,
					event.clientX - drag.centerClientX,
				) *
					180) /
				Math.PI;
			let nextRot = drag.originRotation + (angle - drag.startAngle);
			if (event.shiftKey) nextRot = snapRotation(nextRot, 15);
			nextRot = normalizeRotation(nextRot);
			willDelete = isRotatedFullyOutsidePage(
				geom.x,
				geom.y,
				geom.w,
				geom.h,
				nextRot,
				pageW,
				pageH,
			);
			updateAttributes({ rotation: nextRot });
		}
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
		const rot = normalizeRotation(node.attrs.rotation);
		drag = null;
		if (
			isRotatedFullyOutsidePage(g.x, g.y, g.w, g.h, rot, pageW, pageH)
		) {
			deleteNode();
			return;
		}
		willDelete = false;
		layoutEpoch += 1;
	}

	function onTypographyChange(partial: Partial<FreeformTypography>) {
		updateAttributes(partial);
		layoutEpoch += 1;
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
			if (
				t instanceof HTMLElement &&
				t.closest(".freeform-text-toolbar")
			) {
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
	style="left: {geom.x}px; top: {geom.y}px; width: {geom.w}px; height: {geom.h}px; z-index: {geom.zIndex}; transform: rotate({rotation}deg); transform-origin: center center;"
	onkeydown={onKeyDown}
	onpointerdown={onPointerDownMove}
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
	onpointercancel={onPointerUp}
	ondblclick={enterEdit}
>
	{#if showChrome && kind === "text" && selected && !editing}
		<div
			class="pointer-events-none absolute bottom-full left-1/2 z-[5] mb-2"
			style="transform: translateX(-50%) rotate({-rotation}deg);"
		>
			<div class="pointer-events-auto">
				<FreeformTextToolbar
					value={typography}
					onChange={onTypographyChange}
				/>
			</div>
		</div>
	{/if}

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
		<div
			bind:this={textEl}
			class="freeform-block__text relative z-[1] h-full overflow-hidden px-1 py-0.5 outline-none whitespace-pre-wrap break-words"
			style="font-family: {typography.fontFamily}; font-size: {typography.fontSize}px; font-weight: {typography.fontWeight}; font-style: {typography.fontStyle}; color: {typography.color}; text-align: {typography.textAlign}; line-height: {wrapLineHeight}px;"
			contenteditable="true"
			role="textbox"
			tabindex={0}
			onblur={() => {
				if (editing) exitEdit();
			}}
		></div>
	{:else}
		<div
			bind:this={textEl}
			class="pointer-events-none absolute -left-[9999px] top-0"
			style="font-family: {typography.fontFamily}; font-size: {typography.fontSize}px;"
			aria-hidden="true"
		></div>
		<div
			class="freeform-block__wrap relative z-[1] h-full w-full overflow-hidden"
			style="font-family: {typography.fontFamily}; font-size: {typography.fontSize}px; font-weight: {typography.fontWeight}; font-style: {typography.fontStyle}; color: {typography.color};"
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
		{#each RESIZE_HANDLES as handle (handle)}
			<div
				data-resize-handle={handle}
				class="absolute z-[3] size-3 rounded-sm border-2 border-sky-500 bg-white shadow-sm {HANDLE_CLASS[
					handle
				]}"
				contenteditable="false"
				onpointerdown={(e) => onPointerDownResize(e, handle)}
				onpointermove={onPointerMove}
				onpointerup={onPointerUp}
				onpointercancel={onPointerUp}
				role="presentation"
				aria-hidden="true"
			></div>
		{/each}
		<div
			data-rotate-handle=""
			class="absolute top-0 left-1/2 z-[3] flex -translate-x-1/2 -translate-y-[calc(100%+10px)] cursor-grab flex-col items-center active:cursor-grabbing"
			contenteditable="false"
			onpointerdown={onPointerDownRotate}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerUp}
			role="presentation"
			aria-hidden="true"
		>
			<div class="size-3 rounded-full border-2 border-sky-500 bg-white shadow-sm"></div>
			<div class="h-2.5 w-px bg-sky-500"></div>
		</div>
		{#if willDelete}
			<span
				class="pointer-events-none absolute -top-5 left-0 text-[10px] font-medium text-red-600"
				contenteditable="false"
				style="transform: rotate({-rotation}deg);"
			>
				fora → delete
			</span>
		{/if}
	{/if}
</NodeViewWrapper>
