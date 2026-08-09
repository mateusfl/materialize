import { beginDiagramadorJob } from "./diagramadorClient";

let queue: Promise<unknown> = Promise.resolve();

/**
 * Serialize WASM export/proof jobs. Each job starts with clearResources +
 * font reload so image/font bytes do not accumulate across documents.
 */
export function runExportJob<T>(fn: () => Promise<T>): Promise<T> {
	const run = queue.then(async () => {
		await beginDiagramadorJob();
		return fn();
	});
	queue = run.then(
		() => undefined,
		() => undefined,
	);
	return run;
}
