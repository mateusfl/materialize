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
	loadFixture,
	readDocJson,
	recordPass,
	setPageColumns,
	typeInColumn,
	uniqueMarker,
} from "./helpers";

const SMOKE = "smoke-block-drag-columns";

test.describe("smoke: drag-handle — mover entre colunas", () => {
	test.describe.configure({ retries: 1 });

	test.afterEach(async ({}, testInfo) => {
		await archiveFailureEvidence(testInfo, SMOKE);
	});

	test("gesto: arrasta A da col0 para depois de B na col1", async ({
		page,
	}) => {
		const markerA = uniqueMarker("drag-col-a");
		const markerB = uniqueMarker("drag-col-b");

		await gotoEditor(page);
		await loadFixture(page, "blank-doc");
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
		const textsBefore = columnBlockTexts(before);
		expect(textsBefore[0]?.some((t) => t.includes(markerA))).toBe(true);
		expect(textsBefore[1]?.some((t) => t.includes(markerB))).toBe(true);

		await dragBlockIntoColumn(page, markerA, 1, {
			relativeToMarker: markerB,
			where: "after",
		});

		const after = await readDocJson(page);
		await closeJsonPanel(page);

		expect(extractManchaColumns(after)).toHaveLength(2);
		const textsAfter = columnBlockTexts(after);

		// Source keeps empty paragraph placeholder (same contract as JSON move smoke).
		expect(textsAfter[0]).toHaveLength(1);
		expect(textsAfter[0]?.[0]?.trim() ?? "x").toBe("");

		const destJoined = (textsAfter[1] ?? []).join("\n");
		expect(destJoined).toContain(markerA);
		expect(destJoined).toContain(markerB);
		expect(textsAfter[1]?.length ?? 0).toBeGreaterThanOrEqual(2);
		// Drop after B → order B then A.
		expect(textsAfter[1]?.[0]).toContain(markerB);
		expect(textsAfter[1]?.[1]).toContain(markerA);

		await recordPass(
			SMOKE,
			`gesture dragIntoColumn; A after B in col1; markers=${markerA},${markerB}`,
		);
	});
});
