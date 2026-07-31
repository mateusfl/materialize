import type { Node as PMNode } from "@tiptap/pm/model";
import type { EditorView } from "@tiptap/pm/view";

/** Pixels of slack when comparing block bottoms to the mancha limit. */
export const OVERFLOW_TOLERANCE_PX = 2;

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
	const rect = body.getBoundingClientRect();
	// Limit is the content-box bottom so padding-bottom (marginMm.bottom) counts as mancha.
	const paddingBottom = parseFloat(getComputedStyle(body).paddingBottom) || 0;
	return rect.bottom - paddingBottom - OVERFLOW_TOLERANCE_PX;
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
