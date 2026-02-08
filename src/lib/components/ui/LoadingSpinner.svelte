<script lang="ts">
	interface Props {
		size?: number;
		message?: string;
	}

	let { size = 40, message = '' }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center gap-3">
	<div
		class="animate-spin rounded-full border-4 border-surface-400 border-t-primary-500"
		style="width: {size}px; height: {size}px;"
	></div>
	{#if message}
		<p class="text-sm text-surface-400">{message}</p>
	{/if}
</div>
