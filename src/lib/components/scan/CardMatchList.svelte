<script lang="ts">
	import { ChevronRight, Layers, AlertCircle, Loader2 } from 'lucide-svelte';
	import type { CardSearchResult, CardVersion } from '$lib/api/types';

	interface Props {
		/** List of matched cards */
		cards: CardSearchResult[];
		/** Currently selected card */
		selectedCard: CardSearchResult | null;
		/** Card selection handler */
		onSelect: (card: CardSearchResult) => void;
		/** Loading state */
		loading?: boolean;
		/** Error message */
		error?: string | null;
		/** Original OCR query */
		query?: string;
	}

	let { cards, selectedCard, onSelect, loading = false, error = null, query = '' }: Props = $props();

	function formatMatchText(cardName: string, searchQuery: string): string {
		// Highlight matching parts
		if (!searchQuery) return cardName;
		const regex = new RegExp(`(${escapeRegex(searchQuery)})`, 'gi');
		return cardName.replace(regex, '<mark class="bg-primary-500/30 text-white">$1</mark>');
	}

	function escapeRegex(str: string): string {
		return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	}
</script>

<div class="space-y-2">
	<!-- Header -->
	<div class="flex items-center justify-between px-1">
		<span class="text-sm text-surface-400">
			{#if loading}
				Buscando...
			{:else if cards.length > 0}
				{cards.length} resultado{cards.length !== 1 ? 's' : ''} encontrado{cards.length !== 1 ? 's' : ''}
			{:else if error}
				Sin resultados
			{:else}
				Busca una carta
			{/if}
		</span>
		{#if query}
			<span class="text-xs text-surface-500">"{query}"</span>
		{/if}
	</div>

	<!-- Loading state -->
	{#if loading}
		<div class="flex items-center justify-center gap-2 rounded-lg border border-surface-600 bg-surface-800/50 p-6">
			<Loader2 size={20} class="animate-spin text-primary-500" />
			<span class="text-surface-300">Buscando cartas...</span>
		</div>
	{/if}

	<!-- Error state -->
	{#if error && !loading}
		<div class="flex items-center gap-2 rounded-lg border border-red-600/50 bg-red-900/20 p-4 text-red-400">
			<AlertCircle size={20} />
			<div>
				<p class="font-medium">No se encontraron cartas</p>
				<p class="text-sm text-red-400/70">{error}</p>
			</div>
		</div>
	{/if}

	<!-- Card list -->
	{#if !loading && !error && cards.length > 0}
		<div class="max-h-64 overflow-y-auto rounded-lg border border-surface-600 bg-surface-800/50">
			{#each cards as card (card.name)}
				<button
					type="button"
					onclick={() => onSelect(card)}
					class="flex w-full items-center gap-3 border-b border-surface-700 p-3 text-left last:border-b-0 hover:bg-surface-700/50 focus:bg-surface-700/50 focus:outline-none {selectedCard?.name === card.name ? 'bg-primary-500/10' : ''}"
				>
					<!-- Card image thumbnail -->
					{#if card.image_uri}
						<img
							src={card.image_uri}
							alt={card.name}
							class="h-12 w-10 rounded object-cover"
						/>
					{:else}
						<div class="flex h-12 w-10 items-center justify-center rounded bg-surface-700">
							<span class="text-lg">🃏</span>
						</div>
					{/if}

					<!-- Card info -->
					<div class="min-w-0 flex-1">
						<p class="truncate font-medium text-white">
							{@html formatMatchText(card.name, query)}
						</p>
						<div class="flex items-center gap-2 text-xs text-surface-400">
							{#if card.representative_set}
								<span class="uppercase">{card.representative_set}</span>
							{/if}
							{#if card.print_count > 1}
								<span class="flex items-center gap-1">
									<Layers size={10} />
									{card.print_count} versiones
								</span>
							{/if}
						</div>
					</div>

					<!-- Arrow -->
					<ChevronRight size={18} class="flex-shrink-0 text-surface-400" />
				</button>
			{/each}
		</div>
	{/if}
</div>
