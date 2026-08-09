/**
 * Session cache of image bytes keyed by src URL / data URL.
 * Survives WASM `clearResources` so proof/export jobs do not re-fetch.
 */

const cache = new Map<string, Uint8Array>();
const inflight = new Map<string, Promise<Uint8Array>>();

export async function getCachedImageBytes(
	src: string,
	load: (src: string) => Promise<Uint8Array>,
): Promise<Uint8Array> {
	const hit = cache.get(src);
	if (hit) return hit;

	const pending = inflight.get(src);
	if (pending) return pending;

	const task = load(src)
		.then((bytes) => {
			cache.set(src, bytes);
			inflight.delete(src);
			return bytes;
		})
		.catch((cause) => {
			inflight.delete(src);
			throw cause;
		});
	inflight.set(src, task);
	return task;
}

/** Drop entries whose src is not in `keep` (call after collecting document srcs). */
export function pruneImageBytesCache(keep: Iterable<string>): void {
	const retain = new Set(keep);
	for (const key of cache.keys()) {
		if (!retain.has(key)) cache.delete(key);
	}
}

export function clearImageBytesCache(): void {
	cache.clear();
	inflight.clear();
}

export function imageBytesCacheHas(src: string): boolean {
	return cache.has(src);
}

export function imageBytesCacheSize(): number {
	return cache.size;
}
