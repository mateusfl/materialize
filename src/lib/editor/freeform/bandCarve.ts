/**
 * Band carve geometry for freeform text wrap around rectangular image obstacles.
 * Adapted from pretext demos (`wrap-geometry.ts` / `dynamic-layout.ts`) — not exported by the package.
 */

export type Rect = {
	x: number;
	y: number;
	width: number;
	height: number;
};

export type Interval = {
	left: number;
	right: number;
};

/** Discard leftover slivers narrower than this (same threshold as pretext demos). */
export const MIN_SLOT_WIDTH = 24;

/**
 * Blocked horizontal intervals for rectangles intersecting `[bandTop, bandBottom)`,
 * expanded by padding.
 */
export function getRectIntervalsForBand(
	rects: Rect[],
	bandTop: number,
	bandBottom: number,
	horizontalPadding: number,
	verticalPadding: number,
): Interval[] {
	const intervals: Interval[] = [];
	for (let index = 0; index < rects.length; index++) {
		const rect = rects[index]!;
		if (
			bandBottom <= rect.y - verticalPadding ||
			bandTop >= rect.y + rect.height + verticalPadding
		) {
			continue;
		}
		intervals.push({
			left: rect.x - horizontalPadding,
			right: rect.x + rect.width + horizontalPadding,
		});
	}
	return intervals;
}

/**
 * Carve blocked intervals out of a base allowed interval.
 *
 * Example: base 80..420, blocked 200..310 → 80..200, 310..420
 */
export function carveTextLineSlots(
	base: Interval,
	blocked: Interval[],
	minSlotWidth: number = MIN_SLOT_WIDTH,
): Interval[] {
	let slots: Interval[] = [base];

	for (let blockedIndex = 0; blockedIndex < blocked.length; blockedIndex++) {
		const interval = blocked[blockedIndex]!;
		const next: Interval[] = [];
		for (let slotIndex = 0; slotIndex < slots.length; slotIndex++) {
			const slot = slots[slotIndex]!;
			if (interval.right <= slot.left || interval.left >= slot.right) {
				next.push(slot);
				continue;
			}
			if (interval.left > slot.left) {
				next.push({ left: slot.left, right: interval.left });
			}
			if (interval.right < slot.right) {
				next.push({ left: interval.right, right: slot.right });
			}
		}
		slots = next;
	}

	return slots.filter((slot) => slot.right - slot.left >= minSlotWidth);
}

/**
 * v1: pick a single slot — widest; on ties prefer the leftmost.
 */
export function pickWidestSlot(slots: Interval[]): Interval | null {
	if (slots.length === 0) return null;
	let best = slots[0]!;
	for (let index = 1; index < slots.length; index++) {
		const candidate = slots[index]!;
		const bestWidth = best.right - best.left;
		const candidateWidth = candidate.right - candidate.left;
		if (candidateWidth > bestWidth) {
			best = candidate;
			continue;
		}
		if (candidateWidth < bestWidth) continue;
		if (candidate.left < best.left) best = candidate;
	}
	return best;
}
