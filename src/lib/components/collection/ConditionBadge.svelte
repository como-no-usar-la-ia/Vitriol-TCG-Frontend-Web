<script lang="ts">
	import type { CardCondition } from '$lib/api/types';

	interface Props {
		condition: string | null | undefined;
		size?: 'sm' | 'md' | 'lg';
	}

	let { condition, size = 'md' }: Props = $props();

	// Mapeo de condiciones a colores y etiquetas
	const conditionConfig: Record<string, { label: string; bg: string; text: string }> = {
		mint: { label: 'Mint', bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
		near_mint: { label: 'Near Mint', bg: 'bg-green-500/20', text: 'text-green-400' },
		lightly_played: { label: 'Lightly Played', bg: 'bg-lime-500/20', text: 'text-lime-400' },
		moderately_played: { label: 'Moderately Played', bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
		heavily_played: { label: 'Heavily Played', bg: 'bg-orange-500/20', text: 'text-orange-400' },
		damaged: { label: 'Damaged', bg: 'bg-red-500/20', text: 'text-red-400' }
	};

	const defaultConfig = { label: 'N/A', bg: 'bg-surface-700', text: 'text-surface-400' };

	// Usar $derived para valores que dependen de props reactivos
	const config = $derived(condition ? conditionConfig[condition] || defaultConfig : defaultConfig);

	const sizeClasses = {
		sm: 'px-2 py-0.5 text-xs',
		md: 'px-2.5 py-1 text-sm',
		lg: 'px-3 py-1.5 text-base'
	};
</script>

<span class="inline-flex rounded-full {config.bg} {config.text} {sizeClasses[size]}">
	{config.label}
</span>
