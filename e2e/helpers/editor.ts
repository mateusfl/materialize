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

/** Texts of block children per mancha column (empty paragraph → ""). */
export function columnBlockTexts(doc: TipTapNode): string[][] {
	return extractManchaColumns(doc).map((col) =>
		(col.content ?? []).map((block) => nodeText(block)),
	);
}
