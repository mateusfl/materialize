<script lang="ts">
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Select from '$lib/components/ui/select';
	import {
		fieldsForUi,
		type BlockConfigSchema,
		type BlockConfigValues,
	} from '$lib/editor/blockConfig';

	type Props = {
		schema: BlockConfigSchema;
		values: BlockConfigValues;
		errors?: Record<string, string>;
	};

	let {
		schema,
		values = $bindable(),
		errors = {},
	}: Props = $props();

	const fields = $derived(fieldsForUi(schema));

	function stringValue(key: string): string {
		const value = values[key];
		return value === null || value === undefined ? '' : String(value);
	}

	function isEmptyish(key: string): boolean {
		return stringValue(key).trim().length === 0;
	}

	function enumLabel(fieldKey: string, options: readonly { value: string; label: string }[]): string {
		const current = stringValue(fieldKey);
		return options.find((o) => o.value === current)?.label ?? current;
	}
</script>

{#each fields as field (field.key)}
	{#if field.control === 'text'}
		<div class="flex flex-col gap-1">
			<Label class="text-xs text-stone-500">{field.label}</Label>
			<Input
				type={field.key === 'src' || field.attr === 'src' ? 'url' : 'text'}
				class={errors[field.key] && isEmptyish(field.key) ? 'border-destructive' : ''}
				value={stringValue(field.key)}
				placeholder={field.placeholder}
				required={field.required}
				oninput={(e) => {
					values[field.key] = (e.currentTarget as HTMLInputElement).value;
				}}
			/>
			{#if errors[field.key]}
				<span class="text-destructive text-xs">{errors[field.key]}</span>
			{/if}
		</div>
	{:else if field.control === 'enum' && field.enumValues}
		<div class="flex flex-col gap-1">
			<Label class="text-xs text-stone-500">{field.label}</Label>
			<Select.Root
				type="single"
				value={stringValue(field.key)}
				onValueChange={(value) => {
					if (typeof value === 'string') {
						values[field.key] = value;
					}
				}}
			>
				<Select.Trigger>
					{enumLabel(field.key, field.enumValues)}
				</Select.Trigger>
				<Select.Content>
					{#each field.enumValues as option (option.value)}
						<Select.Item value={option.value} label={option.label}>{option.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			{#if errors[field.key]}
				<span class="text-destructive text-xs">{errors[field.key]}</span>
			{/if}
		</div>
	{/if}
{/each}
