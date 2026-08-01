import type { Node as PMNode } from "@tiptap/pm/model";
import type { Rect } from "./bandCarve";
import { normalizeFreeformKind } from "./geometry";

/** Collect `kind: image` bboxes from a freeform page (page coordinates). */
export function collectImageRects(page: PMNode): Rect[] {
	const rects: Rect[] = [];
	page.forEach((child) => {
		if (child.type.name !== "freeformBlock") return;
		if (normalizeFreeformKind(child.attrs.kind) !== "image") return;
		const x = Number(child.attrs.x);
		const y = Number(child.attrs.y);
		const w = Number(child.attrs.w);
		const h = Number(child.attrs.h);
		if (![x, y, w, h].every((n) => Number.isFinite(n))) return;
		rects.push({ x, y, width: w, height: h });
	});
	return rects;
}

/** Find the freeform page node that contains `pos` (child position inside the page). */
export function findFreeformPageAt(
	doc: PMNode,
	pos: number,
): PMNode | null {
	try {
		const $pos = doc.resolve(pos);
		for (let d = $pos.depth; d > 0; d--) {
			const node = $pos.node(d);
			if (node.type.name === "page" && node.attrs.mode === "freeform") {
				return node;
			}
		}
	} catch {
		return null;
	}
	return null;
}
