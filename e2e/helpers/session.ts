import type { TestInfo } from "@playwright/test";
import { copyFile, mkdir, appendFile, writeFile } from "node:fs/promises";
import path from "node:path";

/** Taxonomia para agentes não repetirem a mesma hipótese. */
export type FailureClass =
	| "selector"
	| "timing"
	| "focus"
	| "product"
	| "env"
	| "unknown";

export type SessionEntry = {
	runId: string;
	status: "PASS" | "FAIL";
	smoke: string;
	failureClass?: FailureClass;
	selector?: string;
	hypothesis?: string;
	nextAction?: string;
	notes?: string;
	evidenceDir?: string;
};

function sessionRoot(smoke: string) {
	return path.join("test-sessions", smoke);
}

export async function ensureSessionDir(smoke: string) {
	const dir = sessionRoot(smoke);
	await mkdir(dir, { recursive: true });
	return dir;
}

/** Append a structured run block to session.md (agent-readable). */
export async function appendSessionLog(smoke: string, entry: SessionEntry) {
	const dir = await ensureSessionDir(smoke);
	const file = path.join(dir, "session.md");
	const lines = [
		"",
		`## Run ${entry.runId}`,
		"",
		`- **status:** ${entry.status}`,
		`- **smoke:** ${entry.smoke}`,
		entry.failureClass ? `- **failure_class:** ${entry.failureClass}` : null,
		entry.selector ? `- **selector:** ${entry.selector}` : null,
		entry.hypothesis ? `- **hypothesis:** ${entry.hypothesis}` : null,
		entry.nextAction ? `- **next_action:** ${entry.nextAction}` : null,
		entry.evidenceDir ? `- **evidence:** ${entry.evidenceDir}` : null,
		entry.notes ? `- **notes:** ${entry.notes}` : null,
		"",
	]
		.filter((l) => l !== null)
		.join("\n");

	try {
		await appendFile(file, lines, "utf8");
	} catch {
		await writeFile(
			file,
			`# Sessão: ${smoke}\n\n## Schema\n\nCampos: status, failure_class (selector|timing|focus|product|env|unknown), selector, hypothesis, next_action, evidence.\n${lines}`,
			"utf8",
		);
	}
}

/**
 * Copy Playwright failure attachments into test-sessions/<smoke>/<runId>/evidence/.
 * Call from test.afterEach when the test failed.
 */
export async function archiveFailureEvidence(
	testInfo: TestInfo,
	smoke: string,
): Promise<string | null> {
	const failed =
		testInfo.status !== "passed" && testInfo.status !== "skipped";
	if (!failed) return null;

	const runId = new Date().toISOString().replace(/[:.]/g, "-");
	const evidenceDir = path.join(sessionRoot(smoke), runId, "evidence");
	await mkdir(evidenceDir, { recursive: true });

	let index = 0;
	for (const attachment of testInfo.attachments) {
		if (!attachment.path) continue;
		const ext = path.extname(attachment.path) || "";
		const base =
			attachment.name.replace(/[^\w.-]+/g, "_") || `attachment-${index}`;
		const dest = path.join(evidenceDir, `${base}${ext}`);
		try {
			await copyFile(attachment.path, dest);
			index += 1;
		} catch {
			/* attachment may already be gone */
		}
	}

	await appendSessionLog(smoke, {
		runId,
		status: "FAIL",
		smoke,
		failureClass: "unknown",
		hypothesis: stripAnsi(testInfo.error?.message ?? "see evidence").slice(
			0,
			240,
		),
		nextAction: "Inspect evidence; classify failure_class in session.md",
		evidenceDir,
	});

	return evidenceDir;
}

function stripAnsi(text: string): string {
	return text.replace(/\u001b\[[0-9;]*m/g, "");
}

export async function recordPass(smoke: string, notes?: string) {
	await appendSessionLog(smoke, {
		runId: new Date().toISOString().replace(/[:.]/g, "-"),
		status: "PASS",
		smoke,
		notes,
	});
}
