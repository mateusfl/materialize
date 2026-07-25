import type { Node as PMNode } from "@tiptap/pm/model";
import type { EditorView } from "@tiptap/pm/view";
import { A4_HEIGHT_PX } from "../types";

export const PAGE_REFLOW_META = "pageReflow";
export const PAGE_SHELL_HEIGHT_PX = A4_HEIGHT_PX;
/** Pixels of slack when comparing block bottoms to the mancha limit. */
export const REFLOW_OVERFLOW_TOLERANCE_PX = 2;

export function getPagePositions(doc: PMNode): number[] {
	const positions: number[] = [];
	let pos = 0;
	for (let i = 0; i < doc.childCount; i++) {
		positions.push(pos);
		pos += doc.child(i).nodeSize;
	}
	return positions;
}

export function getPageBodyLimitBottom(pageDom: HTMLElement): number | null {
	const body = pageDom.querySelector(".page-body");
	if (!(body instanceof HTMLElement)) return null;
	return body.getBoundingClientRect().bottom - REFLOW_OVERFLOW_TOLERANCE_PX;
}

export function getPageDom(
	view: EditorView,
	pagePos: number,
): HTMLElement | null {
	const dom = view.nodeDOM(pagePos);
	if (!(dom instanceof HTMLElement)) return null;
	return dom.closest(".page-node") instanceof HTMLElement
		? (dom.closest(".page-node") as HTMLElement)
		: dom;
}

/**
 * First child index whose DOM extends past `limitBottom`.
 * Skips a sole oversized first child (taller than the mancha) to avoid loops.
 */
export function findOverflowChildIndex(
	view: EditorView,
	parent: PMNode,
	parentPos: number,
	limitBottom: number,
	manchaTop: number,
): number | null {
	const manchaHeight = limitBottom - manchaTop;
	let pos = parentPos + 1;

	for (let i = 0; i < parent.childCount; i++) {
		const child = parent.child(i);
		const dom = view.nodeDOM(pos);
		if (dom instanceof HTMLElement) {
			const rect = dom.getBoundingClientRect();
			if (rect.bottom > limitBottom) {
				if (
					i === 0 &&
					rect.height > manchaHeight + REFLOW_OVERFLOW_TOLERANCE_PX
				) {
					pos += child.nodeSize;
					continue;
				}
				return i;
			}
		}
		pos += child.nodeSize;
	}

	return null;
}

export function getManchaTop(pageDom: HTMLElement): number {
	const body = pageDom.querySelector(".page-body");
	if (body instanceof HTMLElement) {
		return body.getBoundingClientRect().top;
	}
	return pageDom.getBoundingClientRect().top;
}
