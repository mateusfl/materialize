import { describe, expect, test } from "bun:test";
import { matchesSlashQuery } from "./insertBlockAtCaret";

describe("matchesSlashQuery", () => {
	const entry = {
		id: "callout-dica",
		label: "Dica",
		hint: "Orientação rápida",
	};

	test("empty query matches everything", () => {
		expect(matchesSlashQuery("", entry)).toBe(true);
		expect(matchesSlashQuery("   ", entry)).toBe(true);
	});

	test("matches label, hint, and id (case-insensitive)", () => {
		expect(matchesSlashQuery("dic", entry)).toBe(true);
		expect(matchesSlashQuery("ORIENT", entry)).toBe(true);
		expect(matchesSlashQuery("callout", entry)).toBe(true);
	});

	test("rejects unrelated query", () => {
		expect(matchesSlashQuery("título", entry)).toBe(false);
	});
});
