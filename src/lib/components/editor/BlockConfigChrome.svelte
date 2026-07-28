<script lang="ts">
	import type { Snippet } from 'svelte';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';

	type Props = {
		title: string;
		description?: string;
		open?: boolean;
		onOpenChange?: (open: boolean) => void;
		onSave: () => boolean | void;
		canSave?: boolean;
		children: Snippet;
		form: Snippet;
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
	}: Props = $props();

	function handleOpenChange(next: boolean) {
		if (open === next) return;
		open = next;
		onOpenChange?.(next);
	}

	function handleSave() {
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
		class="absolute top-2 right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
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
				{@render form()}
			</div>

			<Dialog.Footer>
				<Dialog.Close>
					{#snippet child({ props })}
						<Button variant="outline" {...props}>Cancelar</Button>
					{/snippet}
				</Dialog.Close>
				<Button type="button" disabled={!canSave} onclick={handleSave}>Salvar</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
</div>
