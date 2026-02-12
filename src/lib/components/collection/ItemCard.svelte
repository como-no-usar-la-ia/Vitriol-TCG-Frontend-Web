<script lang="ts">
	import type { LibraryItem } from '$lib/api/types';
	import { Sparkles, MapPin, Layers } from 'lucide-svelte';
	import ConditionBadge from './ConditionBadge.svelte';
	import QuantitySelector from './QuantitySelector.svelte';

	interface Props {
		item: LibraryItem;
		onClick?: () => void;
	}

	let { item, onClick }: Props = $props();

	function handleCardClick(e: MouseEvent) {
		// No navegar si el click fue en el quantity selector
		if ((e.target as HTMLElement).closest('.quantity-selector')) {
			return;
		}
		onClick?.();
	}

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString('es-ES');
	}
</script>

<button
	onclick={handleCardClick}
	class="w-full rounded-lg border border-surface-600 bg-surface-800 p-4 text-left transition-colors hover:bg-surface-700"
>
	<!-- Header con nombre y foil -->
	<div class="mb-2 flex items-start justify-between gap-2">
		<h3 class="flex-1 font-semibold text-white">{item.card_name}</h3>
		{#if item.is_foil}
			<span class="flex items-center gap-1 rounded bg-yellow-500/20 px-2 py-0.5 text-xs text-yellow-400">
				<Sparkles size={12} />
				Foil
			</span>
		{/if}
	</div>

	<!-- Info -->
	<div class="space-y-1 text-sm text-surface-300">
		<div class="flex items-center justify-between">
			<span>Cantidad:</span>
			<div
				class="quantity-selector"
				role="button"
				tabindex="0"
				onclick={(e) => e.stopPropagation()}
				onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }}
			>
				<QuantitySelector {item} compact={true} />
			</div>
		</div>
		<p>Condición: <ConditionBadge condition={item.condition} size="sm" /></p>
		{#if item.deck_name}
			<p class="flex items-center gap-1">
				<Layers size={14} />
				{item.deck_name}
				{#if item.deck_location_name}
					<span class="text-surface-500">({item.deck_location_name})</span>
				{/if}
			</p>
		{:else if item.location_name}
			<p class="flex items-center gap-1">
				<MapPin size={14} />
				{item.location_name}
			</p>
		{/if}
		{#if item.language}
			<p>Idioma: <span class="uppercase">{item.language}</span></p>
		{/if}
	</div>

	<!-- Footer -->
	<div class="mt-3 border-t border-surface-700 pt-2 text-xs text-surface-500">
		Agregado: {formatDate(item.created_at)}
	</div>
</button>
