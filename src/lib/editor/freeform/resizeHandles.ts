import { normalizeFreeformGeom, type FreeformGeom } from "./geometry";

export type ResizeHandleId =
	| "n"
	| "s"
	| "e"
	| "w"
	| "ne"
	| "nw"
	| "se"
	| "sw";

export const RESIZE_HANDLES: ResizeHandleId[] = [
	"nw",
	"n",
	"ne",
	"e",
	"se",
	"s",
	"sw",
	"w",
];

/** Tailwind-ish position + cursor for each handle (local unrotated frame). */
export const HANDLE_CLASS: Record<ResizeHandleId, string> = {
	nw: "left-0 top-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize",
	n: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 cursor-ns-resize",
	ne: "right-0 top-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize",
	e: "right-0 top-1/2 translate-x-1/2 -translate-y-1/2 cursor-ew-resize",
	se: "right-0 bottom-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize",
	s: "left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 cursor-ns-resize",
	sw: "left-0 bottom-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize",
	w: "left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize",
};

/**
 * Apply local-space delta to origin geom for a given handle (opposite edge anchored).
 */
export function applyResizeHandle(
	origin: FreeformGeom,
	handle: ResizeHandleId,
	localDx: number,
	localDy: number,
): FreeformGeom {
	let { x, y, w, h, zIndex } = origin;

	const affectW = handle.includes("e") || handle.includes("w");
	const affectH = handle.includes("n") || handle.includes("s");
	const fromWest = handle.includes("w");
	const fromNorth = handle.includes("n");

	if (affectW) {
		if (fromWest) {
			const nextW = Math.max(40, origin.w - localDx);
			const used = origin.w - nextW;
			x = origin.x + used;
			w = nextW;
		} else {
			w = Math.max(40, origin.w + localDx);
		}
	}
	if (affectH) {
		if (fromNorth) {
			const nextH = Math.max(32, origin.h - localDy);
			const used = origin.h - nextH;
			y = origin.y + used;
			h = nextH;
		} else {
			h = Math.max(32, origin.h + localDy);
		}
	}

	return normalizeFreeformGeom({ x, y, w, h, zIndex });
}
