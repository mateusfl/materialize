import type { Node as PMNode } from "@tiptap/pm/model";
import type { Rect } from "./bandCarve";
import {
	normalizeFreeformKind,
	normalizeRotation,
} from "./geometry";
import type { Point } from "./wrapHull";

export type ImageObstacle = {
	id: string;
	rect: Rect;
	rotation: number;
	src: string;
	/** Normalized 0–1 hull when available; otherwise rect fallback. */
	hullNorm: Point[] | null;
};

/** Collect image obstacles from a freeform page (page coordinates). */
export function collectImageObstacles(page: PMNode): ImageObstacle[] {
	const list: ImageObstacle[] = [];
	let index = 0;
	page.forEach((child) => {
		if (child.type.name !== "freeformBlock") return;
		if (normalizeFreeformKind(child.attrs.kind) !== "image") return;
		const x = Number(child.attrs.x);
		const y = Number(child.attrs.y);
		const w = Number(child.attrs.w);
		const h = Number(child.attrs.h);
		if (![x, y, w, h].every((n) => Number.isFinite(n))) return;
		const src = String(child.attrs.src ?? "");
		list.push({
			id: `img-${index}-${src.slice(0, 48)}`,
			rect: { x, y, width: w, height: h },
			rotation: normalizeRotation(child.attrs.rotation),
			src,
			hullNorm: null,
		});
		index += 1;
	});
	return list;
}

/** @deprecated Prefer collectImageObstacles — kept for simple rect tests. */
export function collectImageRects(page: PMNode): Rect[] {
	return collectImageObstacles(page).map((o) => o.rect);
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
