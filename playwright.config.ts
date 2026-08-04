import { defineConfig, devices } from "@playwright/test";

/**
 * E2E via Playwright (SvelteKit).
 * @see https://svelte.dev/docs/svelte/testing#End-to-end-tests-with-Playwright
 *
 * Env:
 * - PW_WEB_SERVER=preview|dev  (default: preview)
 * - PW_REUSE=1                 reuse server already on the port (iteração local)
 * - PW_BASE_URL                override base URL
 */
const webServerMode = process.env.PW_WEB_SERVER === "dev" ? "dev" : "preview";
const reuse = process.env.PW_REUSE === "1" || !process.env.CI;
const baseURL = process.env.PW_BASE_URL ?? "http://127.0.0.1:4173";

const webServerCommand =
	webServerMode === "dev"
		? "bun run dev -- --host 127.0.0.1 --port 4173"
		: "bun run build && bun run preview -- --host 127.0.0.1 --port 4173";

export default defineConfig({
	testDir: "e2e",
	testMatch: /(.+\.)?(e2e|spec)\.[jt]s/,
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: [
		["list"],
		["html", { open: "never", outputFolder: "playwright-report" }],
		["json", { outputFile: "test-results/results.json" }],
	],
	timeout: 60_000,
	expect: { timeout: 10_000 },
	use: {
		baseURL,
		trace: "on-first-retry",
		screenshot: "only-on-failure",
		video: "retain-on-failure",
		...devices["Desktop Chrome"],
	},
	webServer: {
		command: webServerCommand,
		url: baseURL,
		reuseExistingServer: reuse,
		timeout: 180_000,
	},
});
