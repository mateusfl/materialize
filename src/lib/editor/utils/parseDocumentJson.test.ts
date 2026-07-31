import { describe, expect, test } from "bun:test";
import { parseDocumentJson } from "./parseDocumentJson";

describe("parseDocumentJson", () => {
	test("rejects empty and invalid JSON", () => {
		expect(parseDocumentJson("").ok).toBe(false);
		expect(parseDocumentJson("{").ok).toBe(false);
		expect(parseDocumentJson("[]").ok).toBe(false);
		expect(parseDocumentJson('"x"').ok).toBe(false);
	});

	test("requires TipTap doc type", () => {
		expect(parseDocumentJson(JSON.stringify({ type: "page" })).ok).toBe(false);
		const ok = parseDocumentJson(
			JSON.stringify({ type: "doc", content: [] }),
		);
		expect(ok.ok).toBe(true);
		if (ok.ok) expect(ok.doc.type).toBe("doc");
	});
});
