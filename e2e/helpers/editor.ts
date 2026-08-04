import { expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const fixturesDir = path.join(
	path.dirname(fileURLToPath(import.meta.url)),
	"..",
	"fixtures",
);

export function uniqueMarker(prefix = "e2e"): string {
	return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function pageNodes(page: Page) {
	return page.locator('[data-testid="page-node"]');
}

export function editorCanvas(page: Page) {
	return page.getByTestId("editor-canvas");
}

export function docJsonPreview(page: Page) {
	return page.getByTestId("doc-json-preview");
}

/** Open app and wait until the editor canvas is ready. */
export async function gotoEditor(page: Page) {
	await page.goto("/");
	await expect(page.getByTestId("editor-root")).toBeVisible({ timeout: 20_000 });
	await expect(editorCanvas(page)).toBeVisible();
	await expect(pageNodes(page).first()).toBeVisible({ timeout: 20_000 });
}

export async function openJsonPanel(page: Page) {
	const preview = docJsonPreview(page);
	if (await preview.isVisible().catch(() => false)) return;
	await page.getByTestId("toggle-json-panel").click();
	await expect(preview).toBeVisible();
}

export async function closeJsonPanel(page: Page) {
	const preview = docJsonPreview(page);
	if (!(await preview.isVisible().catch(() => false))) return;
	// Modal drawer intercepts chrome buttons; Escape closes vaul reliably.
	await page.keyboard.press("Escape");
	await expect(preview).toBeHidden({ timeout: 10_000 });
}

/** Load a JSON fixture via the import panel (deterministic seed). */
export async function loadFixture(
	page: Page,
	fixtureName: "blank-doc" | (string & {}),
) {
	const filePath = path.join(fixturesDir, `${fixtureName}.json`);
	const raw = await readFile(filePath, "utf8");
	await openJsonPanel(page);
	const importArea = page.getByTestId("doc-json-import");
	await importArea.fill(raw);
	await page.getByRole("button", { name: "Importar JSON no editor" }).click();
	await expect(page.getByRole("status")).toContainText(/importado/i, {
		timeout: 10_000,
	});
	await expect(pageNodes(page).first()).toBeVisible();
	await closeJsonPanel(page);
}

export async function insertPage(page: Page) {
	const before = await pageNodes(page).count();
	await page.getByTestId("insert-page").click();
	await expect(pageNodes(page)).toHaveCount(before + 1);
}

/** Click the last ProseMirror surface and type (no slash / drag). */
export async function typeInActiveEditor(page: Page, text: string) {
	const prose = page.locator(".ProseMirror").last();
	await prose.click();
	await page.keyboard.type(text);
}

export async function expectDocJsonContains(page: Page, ...snippets: string[]) {
	await openJsonPanel(page);
	const preview = docJsonPreview(page);
	for (const snippet of snippets) {
		await expect(preview).toContainText(snippet);
	}
}

export async function readDocJsonPreview(page: Page): Promise<string> {
	await openJsonPanel(page);
	return docJsonPreview(page).innerText();
}

/** Parse the live doc preview into a JSON object. */
export async function readDocJson(page: Page): Promise<Record<string, unknown>> {
	const raw = await readDocJsonPreview(page);
	return JSON.parse(raw) as Record<string, unknown>;
}

export function columnNodes(page: Page) {
	return page.locator('[data-type="column"]');
}

/**
 * Set page Diagramação columns via the page settings sidebar.
 * (blank-doc pages carry an explicit `layout` attr — global Diagramação skips them.)
 */
export async function setPageColumns(page: Page, columns: 1 | 2 | 3) {
	const label = columns === 1 ? "1 coluna" : `${columns} colunas`;
	await page
		.getByRole("button", { name: "Configurações da página" })
		.first()
		.click();
	// Global Diagramação (left) and page settings (right) both expose the same
	// radios — scope to the page panel so we hit setPageLayout(scope: "page").
	const pagePanel = page
		.locator("[data-slot=sidebar]")
		.filter({ hasText: "Configurações desta página" });
	await expect(pagePanel).toBeVisible({ timeout: 10_000 });
	const radio = pagePanel.getByRole("radio", { name: label });
	await expect(radio).toBeVisible();
	await radio.click();
	await expect(radio).toHaveAttribute("aria-checked", "true");
	// Close page settings so the canvas is unobstructed.
	await page
		.getByRole("button", { name: "Fechar configurações da página" })
		.first()
		.click();
}

/** Click into a mancha column and type (replaces empty placeholder). */
export async function typeInColumn(page: Page, columnIndex: number, text: string) {
	const col = columnNodes(page).nth(columnIndex);
	await expect(col).toBeVisible();
	await col.click();
	await page.keyboard.type(text);
}

type TipTapNode = {
	type?: string;
	attrs?: Record<string, unknown>;
	content?: TipTapNode[];
	text?: string;
};

function nodeText(node: TipTapNode): string {
	if (node.text) return node.text;
	return (node.content ?? []).map(nodeText).join("");
}

function isEmptyParagraph(node: TipTapNode): boolean {
	return node.type === "paragraph" && nodeText(node).trim() === "";
}

/** Extract `column` children of the first page-level (non-resizable) columnLayout. */
export function extractManchaColumns(doc: TipTapNode): TipTapNode[] {
	const page = doc.content?.find((n) => n.type === "page");
	if (!page?.content) return [];
	const layout = page.content.find(
		(n) =>
			n.type === "columnLayout" &&
			n.attrs?.resizable !== true,
	);
	if (!layout?.content) return [];
	return layout.content.filter((n) => n.type === "column");
}

/** Texts of block children per mancha column (empty paragraph → ""). */
export function columnBlockTexts(doc: TipTapNode): string[][] {
	return extractManchaColumns(doc).map((col) =>
		(col.content ?? []).map((block) => nodeText(block)),
	);
}

/**
 * Move the first block whose text contains `marker` from one mancha column
 * into another, leaving an empty paragraph when the source would be empty.
 * Deterministic substitute for drag-handle (fragile in headless).
 */
export function moveMarkerBetweenColumns(
	doc: TipTapNode,
	marker: string,
	fromCol: number,
	toCol: number,
): TipTapNode {
	const next = structuredClone(doc);
	const columns = extractManchaColumns(next);
	if (columns.length < 2) {
		throw new Error("expected page-level columnLayout with ≥2 columns");
	}
	const source = columns[fromCol];
	const dest = columns[toCol];
	if (!source?.content || !dest) {
		throw new Error(`invalid column indices from=${fromCol} to=${toCol}`);
	}

	const idx = source.content.findIndex((block) =>
		nodeText(block).includes(marker),
	);
	if (idx < 0) {
		throw new Error(`marker "${marker}" not found in column ${fromCol}`);
	}

	const [moved] = source.content.splice(idx, 1);
	if (!moved) throw new Error("splice failed");
	if (source.content.length === 0) {
		source.content = [{ type: "paragraph" }];
	}
	dest.content = [...(dest.content ?? []), moved];
	return next;
}

/** Import a TipTap JSON doc via the JSON panel (same path as fixtures). */
export async function importDocJson(page: Page, doc: unknown) {
	const raw = JSON.stringify(doc, null, 2);
	await openJsonPanel(page);
	const importArea = page.getByTestId("doc-json-import");
	await importArea.fill(raw);
	await page.getByRole("button", { name: "Importar JSON no editor" }).click();
	await expect(page.getByRole("status")).toContainText(/importado/i, {
		timeout: 10_000,
	});
	await closeJsonPanel(page);
}

/** Texts of top-level blocks on the first page (flat mancha, no columns). */
export function pageTopLevelBlockTexts(doc: TipTapNode): string[] {
	const page = doc.content?.find((n) => n.type === "page");
	if (!page?.content) return [];
	return page.content.map((block) => nodeText(block));
}

/** TipTap doc: one flow page with N paragraphs (for drag-reorder smokes). */
export function buildFlatParagraphDoc(...paragraphs: string[]): TipTapNode {
	return {
		type: "doc",
		attrs: {
			version: 1,
			pageDefaults: {
				format: "A4",
				marginMm: { top: 20, right: 18, bottom: 20, left: 18 },
				layout: { columns: 1 },
				typography: {
					h1: { sizePx: 28, weight: "bold" },
					h2: { sizePx: 22, weight: "semibold" },
					h3: { sizePx: 18, weight: "semibold" },
					h4: { sizePx: 16, weight: "semibold" },
					body: { sizePx: 14, weight: "regular" },
					header: { sizePx: 11, weight: "regular" },
					footer: { sizePx: 10, weight: "regular" },
				},
				header: {
					left: "E2E",
					center: "",
					right: "{page}",
					showPageNumber: true,
				},
				footer: { center: "fixture flat-paragraphs" },
			},
		},
		content: [
			{
				type: "page",
				attrs: {
					mode: "flow",
					header: {
						left: "",
						center: "",
						right: "",
						showPageNumber: true,
					},
					footer: { left: "", center: "", right: "" },
					layout: { columns: 1 },
				},
				content: paragraphs.map((text) =>
					text
						? {
								type: "paragraph",
								content: [{ type: "text", text }],
							}
						: { type: "paragraph" },
				),
			},
		],
	};
}

function blockByMarker(page: Page, marker: string) {
	// Headings render as h1–h4, not p — drag smokes must find either.
	return editorCanvas(page)
		.locator(".ProseMirror p, .ProseMirror h1, .ProseMirror h2, .ProseMirror h3, .ProseMirror h4")
		.filter({ hasText: marker })
		.first();
}

/** TipTap dropcursor: "after" must land past the bottom edge (mid/bottom of the box → before). */
const DROP_AFTER_PAD_PX = 16;
/** Grip click opens the block menu unless the pointer moves past ~4px first. */
const GRIP_DRAG_ARM_PX = 10;

function dropPointRelativeToBox(
	box: { x: number; y: number; width: number; height: number },
	where: "before" | "after",
): { x: number; y: number } {
	return {
		x: box.x + Math.min(48, Math.max(8, box.width / 2)),
		y: where === "before" ? box.y + 2 : box.y + box.height + DROP_AFTER_PAD_PX,
	};
}

/** Pointer gesture from an already-revealed grip to a drop point (shared by flat + column drags). */
async function performGripPointerDrag(
	page: Page,
	gripBox: { x: number; y: number; width: number; height: number },
	drop: { x: number; y: number },
) {
	const startX = gripBox.x + gripBox.width / 2;
	const startY = gripBox.y + gripBox.height / 2;

	await page.mouse.move(startX, startY);
	await page.mouse.down();
	await page.mouse.move(startX, startY + GRIP_DRAG_ARM_PX, { steps: 4 });
	await page.mouse.move(drop.x, drop.y, { steps: 36 });
	await page.mouse.up();
	await page.waitForTimeout(200);
}

/** Hover a block until the TipTap drag grip is visible. */
export async function revealBlockDragGrip(page: Page, marker: string) {
	await closeJsonPanel(page);
	const block = blockByMarker(page, marker);
	await expect(block).toBeVisible({ timeout: 10_000 });
	await block.scrollIntoViewIfNeeded();
	await block.hover();
	const grip = page.getByTestId("block-drag-grip");
	await expect(grip).toBeVisible({ timeout: 8_000 });
	return grip;
}

/**
 * Drag the block containing `fromMarker` relative to the block with `toMarker`
 * using the TipTap drag-handle grip (real pointer gesture).
 */
export async function dragBlockRelativeTo(
	page: Page,
	fromMarker: string,
	toMarker: string,
	where: "before" | "after",
) {
	const grip = await revealBlockDragGrip(page, fromMarker);
	const gripBox = await grip.boundingBox();
	if (!gripBox) throw new Error("no bounding box for drag grip");

	const target = blockByMarker(page, toMarker);
	await expect(target).toBeVisible();
	await target.scrollIntoViewIfNeeded();
	const box = await target.boundingBox();
	if (!box) throw new Error(`no bounding box for marker "${toMarker}"`);

	await performGripPointerDrag(page, gripBox, dropPointRelativeToBox(box, where));
}

/**
 * Drag a block into another mancha column via the TipTap drag-handle grip.
 * Prefer dropping relative to a marker already in the destination column.
 */
export async function dragBlockIntoColumn(
	page: Page,
	fromMarker: string,
	toColumnIndex: number,
	opts?: {
		relativeToMarker?: string;
		where?: "before" | "after";
	},
) {
	const grip = await revealBlockDragGrip(page, fromMarker);
	const gripBox = await grip.boundingBox();
	if (!gripBox) throw new Error("no bounding box for drag grip");

	const where = opts?.where ?? "after";
	let drop: { x: number; y: number };

	if (opts?.relativeToMarker) {
		const target = blockByMarker(page, opts.relativeToMarker);
		await expect(target).toBeVisible();
		await target.scrollIntoViewIfNeeded();
		const box = await target.boundingBox();
		if (!box) {
			throw new Error(
				`no bounding box for marker "${opts.relativeToMarker}"`,
			);
		}
		drop = dropPointRelativeToBox(box, where);
	} else {
		const col = columnNodes(page).nth(toColumnIndex);
		await expect(col).toBeVisible({ timeout: 10_000 });
		await col.scrollIntoViewIfNeeded();
		const box = await col.boundingBox();
		if (!box) throw new Error(`no bounding box for column ${toColumnIndex}`);
		drop = {
			x: box.x + box.width / 2,
			y: box.y + Math.min(48, Math.max(16, box.height / 3)),
		};
	}

	await performGripPointerDrag(page, gripBox, drop);
}

/** Document outline tree in the left sidebar (Pages / Documento). */
export function outlineTree(page: Page) {
	return page.getByRole("tree", { name: "Estrutura do documento" });
}

/**
 * Focus a mancha column (or the last ProseMirror), type `/`, pick a slash catalog
 * item by its visible label (e.g. "Título H1").
 *
 * Prefer filter + Enter over menu click: click can race the suggestion plugin and
 * leave part of the next keystrokes inside the `/query` range (deleted on commit).
 */
export async function insertBlockViaSlash(
	page: Page,
	target: { columnIndex: number } | { canvas: "last" },
	blockLabel: string,
) {
	await closeJsonPanel(page);
	if ("columnIndex" in target) {
		const col = columnNodes(page).nth(target.columnIndex);
		await expect(col).toBeVisible();
		await col.click();
	} else {
		await editorCanvas(page).locator(".ProseMirror").last().click();
	}

	await page.keyboard.type("/");
	const menu = page.locator(".slash-command-menu");
	await expect(menu).toBeVisible({ timeout: 8_000 });

	const option = menu.getByRole("option", { name: new RegExp(blockLabel, "i") });
	// Narrow the list so Enter selects the intended catalog entry.
	const filter =
		blockLabel.includes("H1")
			? "h1"
			: blockLabel.includes("H2")
				? "h2"
				: blockLabel.includes("H3")
					? "h3"
					: blockLabel.slice(0, 8).toLowerCase();
	await page.keyboard.type(filter);
	await expect(option).toBeVisible({ timeout: 5_000 });
	await page.keyboard.press("Enter");
	await expect(menu).toBeHidden({ timeout: 5_000 });
}

/** Click the outline “Ir para …” control for a page branch label. */
export async function navigateOutlinePage(page: Page, pageLabel: string) {
	await closeJsonPanel(page);
	const tree = outlineTree(page);
	await expect(tree).toBeVisible();
	await tree
		.getByRole("button", { name: `Ir para ${pageLabel}` })
		.click();
}
