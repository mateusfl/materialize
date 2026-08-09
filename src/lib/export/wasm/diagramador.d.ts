/* tslint:disable */
/* eslint-disable */

/**
 * Register a font face under a family name.
 *
 * `weight` (100–900) and `italic` may be `undefined`, in which case the font's
 * own OS/2 table decides. Returns the face id used by the display list.
 */
export function addFont(family: string, data: Uint8Array, weight?: number | null, italic?: boolean | null): number;

/**
 * Register image bytes (PNG or JPEG) under the key documents reference.
 */
export function addImage(key: string, data: Uint8Array): void;

/**
 * Drop every registered font and image.
 */
export function clearResources(): void;

/**
 * Outline of one glyph as an SVG path, in em units with y growing down.
 *
 * Feed it straight to `new Path2D(d)`, then paint with
 * `translate(run.x + glyph.x, run.y); scale(run.size, run.size)`. Caching the
 * `Path2D` per `(font, glyph)` is worth it — the same glyphs recur constantly.
 */
export function glyphPath(font: number, glyph: number): string | undefined;

/**
 * Outlines for a batch of glyphs of one face, as a `{ [glyphId]: path }`
 * object. One call per face beats one call per glyph when warming the cache.
 */
export function glyphPaths(font: number, glyphs: Uint16Array): any;

/**
 * Lay a document out and return its display list.
 *
 * Never throws for content problems — malformed geometry, missing images and
 * overset frames come back in `diagnostics` so the editor can show the
 * document and flag what is wrong. It throws only if the JSON does not parse.
 */
export function layout(document_json: string): any;

/**
 * Lay a document out and return the display list as a JSON string.
 *
 * Useful for snapshot tests that need to compare against the other bindings.
 */
export function layoutJson(document_json: string): string;

/**
 * Render a document to PDF bytes.
 */
export function renderPdf(document_json: string): Uint8Array;

/**
 * The schema version this build speaks.
 */
export function schemaVersion(): number;

/**
 * Make `family` the fallback for documents that name no font.
 */
export function setDefaultFamily(family: string): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly addFont: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly addImage: (a: number, b: number, c: number, d: number) => void;
    readonly clearResources: () => void;
    readonly glyphPath: (a: number, b: number, c: number) => void;
    readonly glyphPaths: (a: number, b: number, c: number, d: number) => void;
    readonly layout: (a: number, b: number, c: number) => void;
    readonly layoutJson: (a: number, b: number, c: number) => void;
    readonly renderPdf: (a: number, b: number, c: number) => void;
    readonly schemaVersion: () => number;
    readonly setDefaultFamily: (a: number, b: number) => void;
    readonly __wbindgen_export: (a: number, b: number) => number;
    readonly __wbindgen_export2: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export3: (a: number) => void;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export4: (a: number, b: number, c: number) => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
