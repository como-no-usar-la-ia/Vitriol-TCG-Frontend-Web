<script lang="ts">
	import type { Deck, Location } from '$lib/api/types';
	import { Layers, MapPin, Archive, Edit, Trash2 } from 'lucide-svelte';

	interface Props {
		deck: Deck;
		locations?: Location[];
		onClick?: () => void;
		onEdit?: () => void;
		onDelete?: () => void;
	}

	let { deck, locations = [], onClick, onEdit, onDelete }: Props = $props();

	// Buscar el nombre de la ubicación por ID
	const locationName = $derived(() => {
		if (!deck.location_id) return null;
		const loc = locations.find(l => l.id === deck.location_id);
		return loc?.name || null;
	});

	function handleCardClick(e: MouseEvent) {
		// No navegar si el click fue en los botones de acción
		if ((e.target as HTMLElement).closest('.deck-actions')) {
			return;
		}
		onClick?.();
	}

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString('es-ES');
	}

	function getFormatName(formatId: string | null): string {
		// TODO: Map format IDs to names
		if (!formatId) return 'Sin formato';
		return 'Formato';
	}
</script>

<div
	onclick={handleCardClick}
	onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.(); }}
	role="button"
	tabindex="0"
	class="w-full rounded-lg border border-surface-600 bg-surface-800 p-4 text-left transition-colors hover:bg-surface-700 cursor-pointer"
>
	<!-- Header con nombre y archive badge -->
	<div class="mb-2 flex items-start justify-between gap-2">
		<div class="flex items-center gap-2">
			<Layers size={18} class="text-primary-400" />
			<h3 class="flex-1 font-semibold text-white">{deck.name}</h3>
		</div>
		{#if deck.is_archived}
			<span class="flex items-center gap-1 rounded bg-surface-600 px-2 py-0.5 text-xs text-surface-300">
				<Archive size={12} />
				Archivado
			</span>
		{/if}
	</div>

	<!-- Description -->
	{#if deck.description}
		<p class="mb-2 text-sm text-surface-400 line-clamp-2">{deck.description}</p>
	{/if}

	<!-- Info -->
	<div class="space-y-1 text-sm text-surface-300">
		<div class="flex items-center justify-between">
			<span>Cartas:</span>
			<span class="font-medium text-white">{deck.card_count}</span>
		</div>
		{#if deck.location_id}
			<p class="flex items-center gap-1">
				<MapPin size={14} />
				{#if locationName()}
					<span class="text-primary-400">{locationName()}</span>
				{:else}
					<span class="text-surface-500">Ubicación no encontrada</span>
				{/if}
			</p>
		{/if}
	</div>

	<!-- Footer -->
	<div class="mt-3 flex items-center justify-between border-t border-surface-700 pt-2">
		<span class="text-xs text-surface-500">
			Creado: {formatDate(deck.created_at)}
		</span>
		<div class="deck-actions flex gap-2">
			{#if onEdit}
				<button
					type="button"
					onclick={(e) => { e.stopPropagation(); onEdit(); }}
					class="rounded p-1 text-surface-400 hover:bg-surface-700 hover:text-white"
					aria-label="Editar mazo"
				>
					<Edit size={16} />
				</button>
			{/if}
			{#if onDelete}
				<button
					type="button"
					onclick={(e) => { e.stopPropagation(); onDelete(); }}
					class="rounded p-1 text-surface-400 hover:bg-red-500/20 hover:text-red-400"
					aria-label="Eliminar mazo"
				>
					<Trash2 size={16} />
				</button>
			{/if}
		</div>
	</div>
</div>
