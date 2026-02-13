<script lang="ts">
	import type { LibraryItem } from '$lib/api/types';
	import { Sparkles, MapPin, Layers, ImageOff } from 'lucide-svelte';
	import ConditionBadge from './ConditionBadge.svelte';
	import QuantitySelector from './QuantitySelector.svelte';

	interface Props {
		item: LibraryItem;
		onClick?: () => void;
	}

	let { item, onClick }: Props = $props();

	// Image loading state
	let imageLoaded = $state(false);
	let imageError = $state(false);

	function handleCardClick(e: MouseEvent) {
		// No navegar si el click fue en el quantity selector
		if ((e.target as HTMLElement).closest('.quantity-selector')) {
			return;
		}
		onClick?.();
	}

	function handleImageLoad() {
		imageLoaded = true;
	}

	function handleImageError() {
		imageError = true;
	}

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString('es-ES');
	}
</script>

<button
	onclick={handleCardClick}
	class="w-full overflow-hidden rounded-lg border border-surface-600 bg-surface-800 text-left transition-all hover:border-surface-500"
>
	<!-- Card Art - Larger area showing just the illustration -->
	{#if item.image_uri && !imageError}
		<div class="relative h-44 w-full overflow-hidden bg-surface-700">
			<!-- Loading placeholder -->
			{#if !imageLoaded}
				<div class="absolute inset-0 flex items-center justify-center">
					<div class="h-8 w-8 animate-spin rounded-full border-2 border-surface-500 border-t-primary-500"></div>
				</div>
			{/if}
			<img
				src={item.image_uri}
				alt={item.card_name}
				class="h-full w-full object-cover"
				style="object-position: center 15%;"
				class:opacity-0={!imageLoaded}
				onload={handleImageLoad}
				onerror={handleImageError}
				loading="lazy"
			/>
			<!-- Gradient fade at bottom -->
			<div class="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-surface-800 to-transparent"></div>
		</div>
	{:else}
		<!-- No image placeholder -->
		<div class="flex h-32 w-full items-center justify-center bg-surface-700">
			<ImageOff size={40} class="text-surface-500" />
		</div>
	{/if}

	<!-- Card Info - Translucent band below -->
	<div class="bg-surface-800/90 p-3 backdrop-blur-sm">
		<!-- Header con nombre y foil -->
		<div class="mb-1.5 flex items-center justify-between gap-2">
			<h3 class="flex-1 truncate font-semibold text-white">{item.card_name}</h3>
			{#if item.is_foil}
				<span class="flex shrink-0 items-center gap-1 rounded bg-yellow-500/20 px-2 py-0.5 text-xs text-yellow-400">
					<Sparkles size={12} />
					Foil
				</span>
			{/if}
		</div>

		<!-- Info -->
		<div class="space-y-1 text-sm text-surface-300">
			<div class="flex items-center justify-between">
				<span class="text-surface-400">Cantidad:</span>
				<div
					class="quantity-selector"
					role="button"
					tabindex={0}
					onclick={(e) => e.stopPropagation()}
					onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }}
				>
					<QuantitySelector {item} compact={true} />
				</div>
			</div>
			<p class="flex items-center gap-2">
				<span class="text-surface-400">Condición:</span>
				<ConditionBadge condition={item.condition} size="sm" />
			</p>
			{#if item.deck_name}
				<p class="flex items-center gap-1">
					<Layers size={14} class="text-surface-500" />
					<span class="truncate">{item.deck_name}</span>
					{#if item.deck_location_name}
						<span class="truncate text-surface-500">({item.deck_location_name})</span>
					{/if}
				</p>
			{:else if item.location_name}
				<p class="flex items-center gap-1">
					<MapPin size={14} class="text-surface-500" />
					<span class="truncate">{item.location_name}</span>
				</p>
			{/if}
		</div>

		<!-- Footer -->
		<div class="mt-2 border-t border-surface-700 pt-1.5 text-xs text-surface-500">
			{formatDate(item.created_at)}
		</div>
	</div>
</button>
