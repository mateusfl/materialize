<script lang="ts">
	import type { Snippet } from 'svelte';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import BlockConfigForm from '$lib/components/editor/BlockConfigForm.svelte';
	import {
		fieldsForUi,
		readBlockConfig,
		validateBlockConfig,
		writeBlockConfig,
		type BlockConfigSchema,
		type BlockConfigValues,
	} from '$lib/editor/blockConfig';
	import { cn } from '$lib/utils';

	type Props = {
		title: string;
		description?: string;
		open?: boolean;
		onOpenChange?: (open: boolean) => void;
		onSave: (attrs?: Record<string, unknown>) => boolean | void;
		canSave?: boolean;
		children: Snippet;
		form?: Snippet;
		schema?: BlockConfigSchema;
		nodeAttrs?: Record<string, unknown>;
		/** Extra classes for the floating Settings button (position overrides via twMerge). */
		settingsClass?: string;
	};

	let {
		open = $bindable(false),
		onOpenChange,
		onSave,
		canSave = true,
		title,
		description,
		children,
		form,
		schema,
		nodeAttrs,
		settingsClass,
	}: Props = $props();

	let draft = $state<BlockConfigValues>({});
	let fieldErrors = $state<Record<string, string>>({});

	const schemaCanSave = $derived.by(() => {
		if (!schema) return true;
		for (const field of fieldsForUi(schema)) {
			if (!field.required) continue;
			const value = draft[field.key];
			const empty =
				value === null ||
				value === undefined ||
				(typeof value === 'string' && value.trim().length === 0);
			if (empty) return false;
		}
		return true;
	});

	const effectiveCanSave = $derived(schema ? schemaCanSave : canSave);

	function handleOpenChange(next: boolean) {
		if (open === next) return;
		open = next;
		if (next && schema) {
			draft = readBlockConfig(schema.nodeType, nodeAttrs ?? {});
			fieldErrors = {};
		}
		onOpenChange?.(next);
	}

	function handleSave() {
		if (schema) {
			const validation = validateBlockConfig(schema, draft);
			if (!validation.ok) {
				fieldErrors = validation.errors;
				return;
			}
			const result = onSave(writeBlockConfig(schema.nodeType, draft));
			if (result === false) return;
			handleOpenChange(false);
			return;
		}

		const result = onSave();
		if (result === false) return;
		handleOpenChange(false);
	}
</script>

<div class="relative group">
	{@render children()}

	<Button
		type="button"
		variant="secondary"
		size="icon-sm"
		contenteditable="false"
		aria-label="Configurar bloco"
		data-state={open ? 'open' : 'closed'}
		class={cn(
			'absolute top-2 right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100',
			settingsClass,
		)}
		onpointerdown={(e) => e.preventDefault()}
		onclick={(e) => {
			e.preventDefault();
			handleOpenChange(true);
		}}
	>
		<SettingsIcon />
	</Button>

	<Dialog.Root {open} onOpenChange={handleOpenChange}>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>{title}</Dialog.Title>
				{#if description}
					<Dialog.Description>{description}</Dialog.Description>
				{/if}
			</Dialog.Header>

			<div class="flex flex-col gap-3">
				{#if schema}
					<BlockConfigForm {schema} bind:values={draft} errors={fieldErrors} />
				{/if}
				{#if form}
					{@render form()}
				{/if}
			</div>

			<Dialog.Footer>
				<Dialog.Close>
					{#snippet child({ props })}
						<Button variant="outline" {...props}>Cancelar</Button>
					{/snippet}
				</Dialog.Close>
				<Button type="button" disabled={!effectiveCanSave} onclick={handleSave}>Salvar</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
</div>
