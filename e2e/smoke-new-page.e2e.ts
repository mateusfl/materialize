import { expect, test } from "@playwright/test";
import {
	archiveFailureEvidence,
	expectDocJsonContains,
	gotoEditor,
	insertPage,
	loadFixture,
	pageNodes,
	readDocJsonPreview,
	recordPass,
	typeInActiveEditor,
	uniqueMarker,
} from "./helpers";

const SMOKE = "smoke-new-page";

test.describe("smoke: nova página + texto", () => {
	test.afterEach(async ({}, testInfo) => {
		await archiveFailureEvidence(testInfo, SMOKE);
	});

	test("cria página, digita texto e reflete no JSON", async ({ page }) => {
		const marker = uniqueMarker("e2e-smoke");

		await gotoEditor(page);
		await loadFixture(page, "blank-doc");
		await expect(pageNodes(page)).toHaveCount(1);

		await insertPage(page);
		await expect(pageNodes(page)).toHaveCount(2);

		await typeInActiveEditor(page, marker);
		await expectDocJsonContains(page, marker, '"type": "page"');

		const json = await readDocJsonPreview(page);
		expect(json).toContain(marker);

		await recordPass(SMOKE, `marker=${marker}; pages=2`);
	});
});
