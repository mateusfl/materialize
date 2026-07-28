/** Minimum fraction of the layout each column may occupy while resizing. */
export const MIN_FRACTION = 0.15;

const SUM_TOLERANCE = 0.001;

export function equalWidths(count: number): number[] {
	if (count <= 0) return [];
	const fraction = 1 / count;
	return Array.from({ length: count }, () => fraction);
}

/**
 * Returns a normalized copy of `widths` when valid for `count` columns;
 * otherwise equal widths. Values are positive, length matches, sum ≈ 1.
 */
export function normalizeWidths(
	widths: unknown,
	count: number,
): number[] {
	if (count <= 0) return [];
	if (!Array.isArray(widths) || widths.length !== count) {
		return equalWidths(count);
	}

	const parsed: number[] = [];
	for (const value of widths) {
		const n = typeof value === "number" ? value : Number(value);
		if (!Number.isFinite(n) || n <= 0) {
			return equalWidths(count);
		}
		parsed.push(n);
	}

	const sum = parsed.reduce((acc, n) => acc + n, 0);
	if (Math.abs(sum - 1) > SUM_TOLERANCE) {
		return equalWidths(count);
	}

	// Renormalize tiny float drift so callers always get sum === 1.
	return parsed.map((n) => n / sum);
}

/**
 * Redistribute mass between columns `index` and `index + 1` by `delta`
 * (positive grows the left column). Other columns stay fixed. Clamps both
 * sides to {@link MIN_FRACTION}.
 */
export function applyGutterDelta(
	widths: number[],
	index: number,
	delta: number,
): number[] {
	if (
		index < 0 ||
		index >= widths.length - 1 ||
		!Number.isFinite(delta) ||
		delta === 0
	) {
		return normalizeWidths(widths, widths.length);
	}

	const next = [...widths];
	const left = next[index];
	const right = next[index + 1];
	const pairSum = left + right;

	const minLeft = Math.min(MIN_FRACTION, pairSum - MIN_FRACTION);
	const maxLeft = Math.max(MIN_FRACTION, pairSum - MIN_FRACTION);

	let newLeft = left + delta;
	newLeft = Math.min(maxLeft, Math.max(minLeft, newLeft));
	next[index] = newLeft;
	next[index + 1] = pairSum - newLeft;

	return normalizeWidths(next, next.length);
}

/** CSS `grid-template-columns` from fractional widths. */
export function widthsToGridTemplate(widths: number[]): string {
	return widths.map((w) => `minmax(0, ${w}fr)`).join(" ");
}

export function parseWidthsAttribute(raw: string | null): number[] | null {
	if (!raw) return null;
	try {
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return null;
		return parsed.map((v) => Number(v));
	} catch {
		return null;
	}
}

/**
 * True when `widths` is usable as-is for `count` (same rules as normalize,
 * without replacing with equals — used to decide whether to persist/render).
 */
export function isValidWidths(widths: unknown, count: number): boolean {
	if (!Array.isArray(widths) || widths.length !== count || count <= 0) {
		return false;
	}
	let sum = 0;
	for (const value of widths) {
		const n = typeof value === "number" ? value : Number(value);
		if (!Number.isFinite(n) || n <= 0) return false;
		sum += n;
	}
	return Math.abs(sum - 1) <= SUM_TOLERANCE;
}
