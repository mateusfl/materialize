/** Decode natural dimensions of PNG/JPEG image bytes without DOM APIs. */

export type ImageDims = { w: number; h: number };

function pngDims(bytes: Uint8Array): ImageDims | null {
	// PNG signature (8 bytes) + IHDR length/type (8 bytes) → w/h big-endian.
	if (bytes.length < 24) return null;
	if (bytes[0] !== 0x89 || bytes[1] !== 0x50) return null;
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	return { w: view.getUint32(16), h: view.getUint32(20) };
}

function jpegDims(bytes: Uint8Array): ImageDims | null {
	if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	let i = 2;
	while (i + 9 < bytes.length) {
		if (bytes[i] !== 0xff) return null;
		const marker = bytes[i + 1]!;
		// Standalone markers without length: padding and restarts.
		if (marker === 0xff || (marker >= 0xd0 && marker <= 0xd9)) {
			i += 2;
			continue;
		}
		const segLength = view.getUint16(i + 2);
		// SOF markers carry height/width (excluding DHT/DAC/RI scans).
		if (
			(marker >= 0xc0 && marker <= 0xc3) ||
			(marker >= 0xc5 && marker <= 0xc7) ||
			(marker >= 0xc9 && marker <= 0xcb) ||
			(marker >= 0xcd && marker <= 0xcf)
		) {
			return { w: view.getUint16(i + 7), h: view.getUint16(i + 5) };
		}
		i += 2 + segLength;
	}
	return null;
}

/** Natural dimensions of image bytes, or null for unknown formats. */
export function imageDimensions(bytes: Uint8Array): ImageDims | null {
	return pngDims(bytes) ?? jpegDims(bytes);
}
