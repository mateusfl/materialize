import { expect, test } from "@playwright/test";
import {
	archiveFailureEvidence,
	buildFlatParagraphDoc,
	closeJsonPanel,
	dragBlockRelativeTo,
	gotoEditor,
	importDocJson,
	pageTopLevelBlockTexts,
	readDocJson,
	recordPass,
	uniqueMarker,
} from "./helpers";

const SMOKE = "smoke-block-drag-reorder";

test.describe("smoke: drag-handle — reorder flat", () => {
	// DnD against TipTap DragHandle is the flakiest path — one retry locally/CI.
	test.describe.configure({ retries: 1 });

	test.afterEach(async ({}, testInfo) => {
		await archiveFailureEvidence(testInfo, SMOKE);
	});

	test("arrasta parágrafo A para depois de C (ordem B,C,A)", async ({
		page,
	}) => {
		const markerA = uniqueMarker("drag-a");
		const markerB = uniqueMarker("drag-b");
		const markerC = uniqueMarker("drag-c");

		await gotoEditor(page);
		await importDocJson(
			page,
			buildFlatParagraphDoc(markerA, markerB, markerC),
		);

		const before = await readDocJson(page);
		await closeJsonPanel(page);
		expect(pageTopLevelBlockTexts(before)).toEqual([
			markerA,
			markerB,
			markerC,
		]);

		await dragBlockRelativeTo(page, markerA, markerC, "after");

		const after = await readDocJson(page);
		await closeJsonPanel(page);
		expect(pageTopLevelBlockTexts(after)).toEqual([
			markerB,
			markerC,
			markerA,
		]);

		await recordPass(
			SMOKE,
			`gesture dragTo; order B,C,A; markers=${markerA},${markerB},${markerC}`,
		);
	});
});
