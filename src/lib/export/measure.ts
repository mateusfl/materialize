/**
 * Two-pass measurement: walk a diagramador DisplayList (from `layoutJson`)
 * and recover the real painted content height of each text frame, so the
 * adapter can replace its rough estimates with engine-exact heights.
 *
 * Units: points, page coordinates (origin top-left, y down), matching the
 * display list spec.
 */

type Affine = [number, number, number, number, number, number];

const IDENTITY: Affine = [1, 0, 0, 1, 0, 0];

function compose(outer: Affine, inner: Affine): Affine {
	const [a1, b1, c1, d1, e1, f1] = outer;
	const [a2, b2, c2, d2, e2, f2] = inner;
	return [
		a1 * a2 + c1 * b2,
		b1 * a2 + d1 * b2,
		a1 * c2 + c1 * d2,
		b1 * c2 + d1 * d2,
		a1 * e2 + c1 * f2 + e1,
		b1 * e2 + d1 * f2 + f1,
	];
}

function applyY(m: Affine, x: number, y: number): number {
	return m[1] * x + m[3] * y + m[5];
}

type DisplayRect = { x: number; y: number; w: number; h: number };

type DisplayItemNode = {
	type: string;
	source?: { frame?: string } | null;
	// group
	transform?: Affine | null;
	items?: DisplayItemNode[];
	// glyphs
	font?: number;
	size?: number;
	x?: number;
	y?: number;
	// line
	x1?: number;
	y1?: number;
	x2?: number;
	y2?: number;
	stroke?: { width?: number } | null;
	// rect / image
	rect?: DisplayRect;
	fill?: unknown;
};

type DisplayListShape = {
	fonts?: { descender?: number }[];
	pages?: {
		frames?: { id: string; rect: DisplayRect; overset?: boolean }[];
		items?: DisplayItemNode[];
	}[];
};

/** Overset frames grew by this factor so the second pass gives them room. */
const OVERSET_GROWTH = 1.25;

/**
 * Map of frame id → painted content height in points. Frames that overset
 * (content clipped) map to their rect height × OVERSET_GROWTH instead of a
 * clipped measurement, so the second pass expands rather than locks the clip.
 */
export function measureTextContentHeights(
	layoutJson: string,
): Map<string, number> {
	const dl = JSON.parse(layoutJson) as DisplayListShape;
	const fonts = dl.fonts ?? [];
	const result = new Map<string, number>();

	for (const page of dl.pages ?? []) {
		const frameTop = new Map<string, number>();
		const frameHeight = new Map<string, number>();
		const overset = new Set<string>();
		for (const frame of page.frames ?? []) {
			frameTop.set(frame.id, frame.rect.y);
			frameHeight.set(frame.id, frame.rect.h);
			if (frame.overset) overset.add(frame.id);
		}

		const bottom = new Map<string, number>();
		const bump = (frameId: string | undefined, y: number) => {
			if (!frameId) return;
			bottom.set(frameId, Math.max(bottom.get(frameId) ?? 0, y));
		};

		const walk = (items: DisplayItemNode[] | undefined, m: Affine): void => {
			for (const item of items ?? []) {
				const frameId = item.source?.frame;
				if (item.type === "group") {
					walk(
						item.items,
						item.transform ? compose(m, item.transform) : m,
					);
					continue;
				}
				if (item.type === "glyphs") {
					const size = item.size ?? 0;
					const descender = -(fonts[item.font ?? 0]?.descender ?? -0.25);
					bump(frameId, applyY(m, item.x ?? 0, item.y ?? 0) + size * descender);
					continue;
				}
				if (item.type === "line") {
					const y = Math.max(
						applyY(m, item.x1 ?? 0, item.y1 ?? 0),
						applyY(m, item.x2 ?? 0, item.y2 ?? 0),
					);
					bump(frameId, y + (item.stroke?.width ?? 0) / 2);
					continue;
				}
				if ((item.type === "rect" || item.type === "image") && item.rect) {
					if (item.type === "rect" && item.fill == null) continue;
					bump(
						frameId,
						applyY(m, item.rect.x, item.rect.y + item.rect.h),
					);
				}
			}
		};
		walk(page.items, IDENTITY);

		for (const [id, y] of bottom) {
			const top = frameTop.get(id);
			if (top == null) continue;
			if (overset.has(id)) {
				result.set(id, (frameHeight.get(id) ?? 0) * OVERSET_GROWTH);
			} else {
				result.set(id, Math.max(0, y - top));
			}
		}
		// Overset frames with no painted items still need to grow.
		for (const id of overset) {
			if (!result.has(id)) {
				result.set(id, (frameHeight.get(id) ?? 0) * OVERSET_GROWTH);
			}
		}
	}

	return result;
}
