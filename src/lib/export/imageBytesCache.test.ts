import { describe, expect, test, beforeEach } from "bun:test";
import {
	clearImageBytesCache,
	getCachedImageBytes,
	imageBytesCacheHas,
	imageBytesCacheSize,
	pruneImageBytesCache,
} from "./imageBytesCache";

beforeEach(() => {
	clearImageBytesCache();
});

describe("imageBytesCache", () => {
	test("loads once per src and reuses bytes", async () => {
		let loads = 0;
		const load = async (src: string) => {
			loads += 1;
			return new Uint8Array([src.length]);
		};

		const a = await getCachedImageBytes("https://example.com/a.png", load);
		const b = await getCachedImageBytes("https://example.com/a.png", load);
		expect(loads).toBe(1);
		expect(a).toBe(b);
		expect(imageBytesCacheHas("https://example.com/a.png")).toBe(true);
	});

	test("coalesces concurrent loads for the same src", async () => {
		let loads = 0;
		const load = async () => {
			loads += 1;
			await Promise.resolve();
			return new Uint8Array([1, 2, 3]);
		};

		const [a, b] = await Promise.all([
			getCachedImageBytes("same", load),
			getCachedImageBytes("same", load),
		]);
		expect(loads).toBe(1);
		expect(a).toBe(b);
	});

	test("prune keeps only listed srcs", async () => {
		const load = async (src: string) => new Uint8Array([src.charCodeAt(0)]);
		await getCachedImageBytes("keep", load);
		await getCachedImageBytes("drop", load);
		expect(imageBytesCacheSize()).toBe(2);

		pruneImageBytesCache(["keep"]);
		expect(imageBytesCacheHas("keep")).toBe(true);
		expect(imageBytesCacheHas("drop")).toBe(false);
		expect(imageBytesCacheSize()).toBe(1);
	});

	test("failed load is not cached and can retry", async () => {
		let loads = 0;
		const load = async () => {
			loads += 1;
			if (loads === 1) throw new Error("network");
			return new Uint8Array([9]);
		};

		await expect(getCachedImageBytes("flaky", load)).rejects.toThrow("network");
		expect(imageBytesCacheHas("flaky")).toBe(false);

		const bytes = await getCachedImageBytes("flaky", load);
		expect(loads).toBe(2);
		expect(bytes[0]).toBe(9);
	});
});
