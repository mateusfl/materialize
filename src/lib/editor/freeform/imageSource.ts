export function isUsableImageSrc(value: string): boolean {
	const src = value.trim();
	if (!src) return false;
	if (src.startsWith("data:image/")) return true;
	try {
		const url = new URL(src);
		return url.protocol === "http:" || url.protocol === "https:";
	} catch {
		return false;
	}
}

export function readFileAsDataUrl(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") resolve(reader.result);
			else reject(new Error("Falha ao ler o arquivo"));
		};
		reader.onerror = () =>
			reject(reader.error ?? new Error("Falha ao ler o arquivo"));
		reader.readAsDataURL(file);
	});
}

export function probeImageSize(
	src: string,
): Promise<{ width: number; height: number }> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () =>
			resolve({ width: img.naturalWidth, height: img.naturalHeight });
		img.onerror = () =>
			reject(new Error("Não foi possível carregar a imagem"));
		img.src = src;
	});
}

/** Fit natural size into a freeform-friendly box on the A4 surface. */
export function fitFreeformImageSize(
	naturalWidth: number,
	naturalHeight: number,
	maxWidth = 420,
	maxHeight = 320,
): { w: number; h: number } {
	if (naturalWidth <= 0 || naturalHeight <= 0) {
		return { w: 240, h: 160 };
	}
	const scale = Math.min(
		1,
		maxWidth / naturalWidth,
		maxHeight / naturalHeight,
	);
	return {
		w: Math.max(40, Math.round(naturalWidth * scale)),
		h: Math.max(32, Math.round(naturalHeight * scale)),
	};
}

const IMAGE_MIME = /^image\/(png|jpe?g|gif|webp|svg\+xml|bmp|avif)$/i;

export function isImageFile(file: File): boolean {
	if (file.type && IMAGE_MIME.test(file.type)) return true;
	return /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i.test(file.name);
}
