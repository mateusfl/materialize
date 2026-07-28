export const FOCUS_NO_SCROLL = { scrollIntoView: false } as const;

export function preserveScroll(run: () => void): void {
	const scrollEl = document.scrollingElement ?? document.documentElement;
	const scrollTop = scrollEl.scrollTop;
	run();
	requestAnimationFrame(() => {
		scrollEl.scrollTop = scrollTop;
	});
}
