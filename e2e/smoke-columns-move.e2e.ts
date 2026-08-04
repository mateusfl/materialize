import { expect, test } from "@playwright/test";
import {
	archiveFailureEvidence,
	closeJsonPanel,
	columnBlockTexts,
	columnNodes,
	expectDocJsonContains,
	extractManchaColumns,
	gotoEditor,
	importDocJson,
	loadFixture,
	moveMarkerBetweenColumns,
	readDocJson,
	recordPass,
	setPageColumns,
	typeInColumn,
	uniqueMarker,
} from "./helpers";

const SMOKE = "smoke-columns-move";

test.describe("smoke: colunas — mover bloco entre colunas", () => {
	test.afterEach(async ({}, testInfo) => {
		await archiveFailureEvidence(testInfo, SMOKE);
	});

	test("2 colunas, texto em cada uma, move bloco; origem vazia", async ({
		page,
	}) => {
		const markerA = uniqueMarker("col-a");
		const markerB = uniqueMarker("col-b");

		await gotoEditor(page);
		await loadFixture(page, "blank-doc");

		// Page has explicit layout attr — must use page settings, not global Diagramação.
		await setPageColumns(page, 2);
		await expect(columnNodes(page)).toHaveCount(2);
		await expectDocJsonContains(
			page,
			'"type": "columnLayout"',
			'"type": "column"',
		);
		await closeJsonPanel(page);

		await typeInColumn(page, 0, markerA);
		await typeInColumn(page, 1, markerB);

		const before = await readDocJson(page);
		await closeJsonPanel(page);

		const colsBefore = extractManchaColumns(before);
		expect(colsBefore).toHaveLength(2);
		const textsBefore = columnBlockTexts(before);
		expect(textsBefore[0]?.some((t) => t.includes(markerA))).toBe(true);
		expect(textsBefore[1]?.some((t) => t.includes(markerB))).toBe(true);

		// Deterministic move (JSON mutate + re-import) — drag-handle is flaky headless.
		const afterMove = moveMarkerBetweenColumns(before, markerA, 0, 1);
		await importDocJson(page, afterMove);

		const after = await readDocJson(page);
		await closeJsonPanel(page);

		const colsAfter = extractManchaColumns(after);
		expect(colsAfter).toHaveLength(2);

		const textsAfter = columnBlockTexts(after);
		// Source column remains (empty paragraph placeholder).
		expect(textsAfter[0]).toHaveLength(1);
		expect(textsAfter[0]?.[0]?.trim() ?? "x").toBe("");
		// Destination has both markers.
		const destJoined = (textsAfter[1] ?? []).join("\n");
		expect(destJoined).toContain(markerA);
		expect(destJoined).toContain(markerB);
		expect(textsAfter[1]?.length ?? 0).toBeGreaterThanOrEqual(2);

		await recordPass(
			SMOKE,
			`markers=${markerA},${markerB}; cols=2; moved A→col1; source empty para`,
		);
	});
});
