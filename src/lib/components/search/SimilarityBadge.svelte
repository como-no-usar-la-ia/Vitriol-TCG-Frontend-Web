<script lang="ts">
	interface Props {
		similarity: number;
	}

	let { similarity }: Props = $props();

	const percent = $derived(Math.round(similarity * 100));
	const colorClass = $derived(
		percent >= 80
			? 'bg-emerald-500/20 text-emerald-400'
			: percent >= 60
				? 'bg-yellow-500/20 text-yellow-400'
				: 'bg-red-500/20 text-red-400'
	);
</script>

<span class="inline-flex rounded-full px-2 py-0.5 text-xs font-medium {colorClass}">
	{percent}%
</span>
