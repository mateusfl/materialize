<script lang="ts">
	import { Button } from "$lib/components/ui/button";
	import * as Dialog from "$lib/components/ui/dialog";
	import { FileDropZone } from "$lib/components/ui/file-drop-zone";
	import { Input } from "$lib/components/ui/input";
	import { Label } from "$lib/components/ui/label";
	import {
		fitFreeformImageSize,
		isImageFile,
		isUsableImageSrc,
		probeImageSize,
		readFileAsDataUrl,
	} from "$lib/editor/freeform/imageSource";

	export type FreeformImageInsert = {
		src: string;
		alt: string;
		w: number;
		h: number;
	};

	type Props = {
		open?: boolean;
		onOpenChange?: (open: boolean) => void;
		onInsert: (image: FreeformImageInsert) => void;
	};

	let {
		open = $bindable(false),
		onOpenChange,
		onInsert,
	}: Props = $props();

	let url = $state("");
	let alt = $state("");
	let fileName = $state<string | null>(null);
	let fileSrc = $state<string | null>(null);
	let previewSrc = $state<string | null>(null);
	let probedSize = $state<{ width: number; height: number } | null>(null);
	let error = $state<string | null>(null);
	let busy = $state(false);

	const activeSrc = $derived(fileSrc?.trim() || url.trim());
	const canInsert = $derived(isUsableImageSrc(activeSrc) && !busy);

	function reset() {
		url = "";
		alt = "";
		fileName = null;
		fileSrc = null;
		previewSrc = null;
		probedSize = null;
		error = null;
		busy = false;
	}

	function handleOpenChange(next: boolean) {
		if (open === next) return;
		open = next;
		if (!next) reset();
		onOpenChange?.(next);
	}

	async function refreshPreview(src: string) {
		if (!isUsableImageSrc(src)) {
			previewSrc = null;
			probedSize = null;
			return;
		}
		try {
			probedSize = await probeImageSize(src);
			previewSrc = src;
			error = null;
		} catch {
			previewSrc = null;
			probedSize = null;
			error = "Não foi possível pré-visualizar essa imagem.";
		}
	}

	async function onUrlInput() {
		fileSrc = null;
		fileName = null;
		error = null;
		const next = url.trim();
		if (!next) {
			previewSrc = null;
			probedSize = null;
			return;
		}
		if (!isUsableImageSrc(next)) {
			previewSrc = null;
			probedSize = null;
			error = "Use uma URL http(s) ou data:image.";
			return;
		}
		await refreshPreview(next);
	}

	async function onFile(file: File) {
		error = null;
		if (!isImageFile(file)) {
			error = "Envie um arquivo de imagem (PNG, JPG, GIF, WebP…).";
			return;
		}
		busy = true;
		try {
			const dataUrl = await readFileAsDataUrl(file);
			fileSrc = dataUrl;
			fileName = file.name;
			url = "";
			if (!alt.trim()) alt = file.name.replace(/\.[^.]+$/, "");
			await refreshPreview(dataUrl);
		} catch {
			error = "Não foi possível ler o arquivo.";
			fileSrc = null;
			fileName = null;
			previewSrc = null;
			probedSize = null;
		} finally {
			busy = false;
		}
	}

	async function insert() {
		const src = activeSrc;
		if (!isUsableImageSrc(src) || busy) return;
		busy = true;
		error = null;

		let natural = probedSize;
		try {
			if (!natural) natural = await probeImageSize(src);
		} catch {
			error = "Não foi possível carregar a imagem para inserir.";
			busy = false;
			return;
		}

		const size = fitFreeformImageSize(natural.width, natural.height);
		const payload: FreeformImageInsert = {
			src,
			alt: alt.trim() || fileName?.replace(/\.[^.]+$/, "") || "Imagem",
			w: size.w,
			h: size.h,
		};

		// Close first, then insert on the next tick. TipTap's doc update can
		// remount the page NodeView (and this dialog) mid-call; inserting while
		// still inside the dialog's try/finally made that look like a load error.
		const commit = onInsert;
		handleOpenChange(false);
		queueMicrotask(() => commit(payload));
	}
</script>

<Dialog.Root {open} onOpenChange={handleOpenChange}>
	<Dialog.Content class="flex max-h-[min(90vh,640px)] flex-col gap-4 sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>Inserir imagem</Dialog.Title>
			<Dialog.Description>
				Cole uma URL ou envie um arquivo local para colocar na página livre.
			</Dialog.Description>
		</Dialog.Header>

		<div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pe-1">
			<div class="flex flex-col gap-1.5">
				<Label for="freeform-image-url">URL</Label>
				<Input
					id="freeform-image-url"
					type="url"
					placeholder="https://…"
					bind:value={url}
					disabled={busy}
					oninput={() => {
						void onUrlInput();
					}}
				/>
			</div>

			<div class="relative flex items-center gap-3">
				<div class="bg-border h-px flex-1"></div>
				<span class="text-muted-foreground text-[10px] font-medium tracking-wide uppercase"
					>ou</span
				>
				<div class="bg-border h-px flex-1"></div>
			</div>

			<FileDropZone
				accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif,.png,.jpg,.jpeg,.gif,.webp,.svg,.avif"
				{fileName}
				emptyLabel="Solte uma imagem aqui ou clique para escolher"
				emptyHint="PNG, JPG, GIF, WebP…"
				disabled={busy}
				onFile={(file) => {
					void onFile(file);
				}}
			/>

			<div class="flex flex-col gap-1.5">
				<Label for="freeform-image-alt">Texto alternativo</Label>
				<Input
					id="freeform-image-alt"
					type="text"
					placeholder="Descrição da imagem"
					bind:value={alt}
					disabled={busy}
				/>
			</div>

			{#if previewSrc}
				<div
					class="bg-muted/40 overflow-hidden rounded-md border border-border"
				>
					<img
						src={previewSrc}
						alt={alt.trim() || "Pré-visualização"}
						class="mx-auto max-h-40 object-contain"
					/>
				</div>
			{/if}

			{#if error}
				<p class="text-destructive text-xs" role="alert">{error}</p>
			{/if}
		</div>

		<Dialog.Footer>
			<Dialog.Close>
				{#snippet child({ props })}
					<Button variant="outline" {...props} disabled={busy}>Cancelar</Button>
				{/snippet}
			</Dialog.Close>
			<Button type="button" disabled={!canInsert} onclick={() => void insert()}>
				{busy ? "Inserindo…" : "Inserir"}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
