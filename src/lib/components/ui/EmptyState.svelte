<script lang="ts">
	import type { ComponentType } from 'svelte';
	import type { IconNode } from 'lucide-svelte';

	interface Props {
		icon: ComponentType;
		title: string;
		message: string;
		actionText?: string;
		onAction?: () => void;
	}

	let { icon: Icon, title, message, actionText, onAction }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center gap-4 py-12 px-6 text-center">
	<div class="text-surface-500">
		<Icon size={64} strokeWidth={1.5} />
	</div>

	<div class="space-y-2">
		<h3 class="text-xl font-semibold text-white">{title}</h3>
		<p class="text-surface-400">{message}</p>
	</div>

	{#if actionText && onAction}
		<button
			onclick={onAction}
			class="mt-4 rounded-lg bg-primary-500 px-6 py-2 font-semibold text-white hover:bg-primary-600"
		>
			{actionText}
		</button>
	{/if}
</div>
