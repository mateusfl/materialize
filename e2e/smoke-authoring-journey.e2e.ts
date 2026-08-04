import { expect, test } from "@playwright/test";
import {
	archiveFailureEvidence,
	closeJsonPanel,
	columnBlockTexts,
	columnNodes,
	dragBlockIntoColumn,
	expectDocJsonContains,
	extractManchaColumns,
	gotoEditor,
	insertBlockViaSlash,
	insertPage,
	loadFixture,
	navigateOutlinePage,
	outlineTree,
	pageNodes,
	readDocJson,
	recordPass,
	setPageColumns,
	typeInColumn,
	uniqueMarker,
} from "./helpers";

const SMOKE = "smoke-authoring-journey";

test.describe("smoke: jornada — slash + colunas + drag + outline", () => {
	test.describe.configure({ retries: 1 });

	test.afterEach(async ({}, testInfo) => {
		await archiveFailureEvidence(testInfo, SMOKE);
	});

	test("H1 via slash, drag entre colunas, outline e navegar página", async ({
		page,
	}) => {
		const markerH = uniqueMarker("jour-h");
		const markerB = uniqueMarker("jour-b");

		await gotoEditor(page);
		await loadFixture(page, "blank-doc");
		await setPageColumns(page, 2);
		await expect(columnNodes(page)).toHaveCount(2);

		// Slash insert in column 0 → heading, then type unique text.
		await insertBlockViaSlash(page, { columnIndex: 0 }, "Título H1");
		await page.keyboard.type(markerH);

		await typeInColumn(page, 1, markerB);

		const before = await readDocJson(page);
		await closeJsonPanel(page);
		expect(extractManchaColumns(before)).toHaveLength(2);
		const textsBefore = columnBlockTexts(before);
		expect(textsBefore[0]?.some((t) => t.includes(markerH))).toBe(true);
		expect(textsBefore[1]?.some((t) => t.includes(markerB))).toBe(true);

		// Real drag: heading from col0 → after paragraph in col1.
		await dragBlockIntoColumn(page, markerH, 1, {
			relativeToMarker: markerB,
			where: "after",
		});

		const afterDrag = await readDocJson(page);
		await closeJsonPanel(page);
		const textsAfter = columnBlockTexts(afterDrag);
		expect(textsAfter[0]).toHaveLength(1);
		expect(textsAfter[0]?.[0]?.trim() ?? "x").toBe("");
		expect(textsAfter[1]?.[0]).toContain(markerB);
		expect(textsAfter[1]?.[1]).toContain(markerH);
		await expectDocJsonContains(page, '"type": "heading"', `"text": "${markerH}"`);
		await closeJsonPanel(page);

		// Second page so outline navigation is meaningful.
		await insertPage(page);
		await expect(pageNodes(page)).toHaveCount(2);

		const tree = outlineTree(page);
		await expect(tree).toBeVisible();
		await expect(tree.getByText("Página 1", { exact: true })).toBeVisible();
		await expect(tree.getByText("Página 2", { exact: true })).toBeVisible();

		// columnLayout / columns start collapsed — expand to see leaves.
		await tree.getByRole("button", { name: "Expandir Colunas" }).click();
		await tree.getByRole("button", { name: "Expandir Coluna" }).first().click();
		await tree.getByRole("button", { name: "Expandir Coluna" }).last().click();

		await expect(tree.getByText(`H1: ${markerH}`)).toBeVisible();
		await expect(tree.getByText(markerB, { exact: true })).toBeVisible();

		await navigateOutlinePage(page, "Página 2");
		await expect(pageNodes(page).nth(1)).toBeVisible();
		await navigateOutlinePage(page, "Página 1");
		await expect(pageNodes(page).first()).toBeVisible();

		await recordPass(
			SMOKE,
			`slash H1; drag H→col1; outline H1+B; nav pages; markers=${markerH},${markerB}`,
		);
	});
});
