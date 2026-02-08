<script lang="ts">
	import { Search, ChevronRight, Loader2, AlertCircle } from 'lucide-svelte';
	import { api } from '$lib/api/client';

	interface Props {
		onCardSelect: (cardId: string, cardName: string) => void;
		disabled?: boolean;
	}

	let { onCardSelect, disabled = false }: Props = $props();

	let query = $state('');
	let results = $state<Array<{ id: string; name: string; set_code?: string }>>([]);
	let loading = $state(false);
	let showResults = $state(false);
	let selectedIndex = $state(-1);
	let searchError = $state<string | null>(null);

	// Usar variable local NO reactiva para el timeout
	let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

	async function searchCards() {
		console.log('searchCards called with query:', query);

		if (query.length < 2) {
			results = [];
			showResults = false;
			searchError = null;
			console.log('Query too __REDACTADO_INTERNAL_API_SECRET__, hiding results');
			return;
		}

		loading = true;
		showResults = true;
		selectedIndex = -1;
		searchError = null;
		console.log('Setting showResults to true, loading to true');

		try {
			console.log('Making API request to /search with:', { query, limit: 8 });
			const response = await api.post<{
				items: Array<{ id: string; name: string; set_code?: string }>;
				total: number
			}>(
				'/search',
				{ query, limit: 8 }
			);
			console.log('API response:', response);
			results = response.items || [];
			console.log('Results count:', results.length);
			console.log('showResults:', showResults, 'results.length:', results.length);
		} catch (error: any) {
			console.error('Error searching cards:', error);
			searchError = error?.error || error?.message || 'Error al buscar cartas';
			results = [];
		} finally {
			loading = false;
		}
	}

	// Debounce: buscar 300ms después de que el usuario deja de escribir
	$effect(() => {
		const currentQuery = query; // Capturar valor actual

		console.log('Query changed:', currentQuery);

		// Limpiar timeout anterior
		if (timeoutHandle) {
			clearTimeout(timeoutHandle);
		}

		// Solo buscar si hay 2+ caracteres
		if (currentQuery.length >= 2) {
			timeoutHandle = setTimeout(() => {
				searchCards();
			}, 300);
		} else {
			// Limpiar resultados si hay menos de 2 caracteres
			results = [];
			showResults = false;
			searchError = null;
		}

		// Cleanup al destruir el componente
		return () => {
			if (timeoutHandle) clearTimeout(timeoutHandle);
		};
	});

	function selectCard(cardId: string, cardName: string) {
		console.log('Card selected:', cardId, cardName);
		query = cardName;
		results = [];
		showResults = false;
		onCardSelect(cardId, cardName);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!showResults || results.length === 0) return;

		if (e.key === 'ArrowDown') {
			e.preventDefault();
			selectedIndex = Math.min(selectedIndex + 1, results.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			selectedIndex = Math.max(selectedIndex - 1, -1);
		} else if (e.key === 'Enter' && selectedIndex >= 0) {
			e.preventDefault();
			const card = results[selectedIndex];
			selectCard(card.id, card.name);
		} else if (e.key === 'Escape') {
			showResults = false;
			results = [];
		}
	}

	function clearInput() {
		query = '';
		results = [];
		showResults = false;
		searchError = null;
	}

	function getSelectedIndex(index: number) {
		return selectedIndex === index ? 'bg-surface-700' : '';
	}
</script>

<div class="relative">
	<!-- Input -->
	<div class="relative">
		<div class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-surface-400">
			<Search size={20} />
		</div>

		<input
			type="text"
			bind:value={query}
			onkeydown={handleKeydown}
			disabled={disabled}
			placeholder="Buscar carta por nombre..."
			class="w-full rounded-lg border border-surface-600 bg-surface-800 py-2 pl-10 pr-10 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none disabled:opacity-50"
		/>

		{#if query}
			<button
				onclick={clearInput}
				disabled={disabled}
				class="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200 disabled:opacity-50"
				aria-label="Limpiar búsqueda"
			>
				{#if loading}
					<Loader2 size={20} class="animate-spin" />
				{:else}
					✕
				{/if}
			</button>
		{/if}
	</div>

	<!-- Results Dropdown -->
	{#if showResults && results.length > 0}
		<div class="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-surface-600 bg-surface-900 shadow-xl">
			{#each results as card, index (card.id)}
				<button
					onclick={() => selectCard(card.id, card.name)}
					class="w-full px-4 py-3 text-left hover:bg-surface-700 focus:bg-surface-700 focus:outline-none {getSelectedIndex(index)}"
				>
					<div class="flex items-center justify-between gap-2">
						<span class="text-white">{card.name}</span>
						<div class="flex items-center gap-2 text-surface-400">
							{#if card.set_code}
								<span class="text-xs uppercase">{card.set_code}</span>
							{/if}
							<ChevronRight size={16} />
						</div>
					</div>
				</button>
			{/each}
		</div>
	{:else if showResults && searchError}
		<div class="absolute z-10 mt-1 w-full rounded-lg border border-red-600 bg-red-900/20 p-4 text-center shadow-xl">
		<div class="flex items-center justify-center gap-2 text-red-400">
			<AlertCircle size={16} />
			<span class="text-sm">{searchError}</span>
		</div>
	</div>
	{:else if showResults && query.length >= 2 && !loading}
		<div class="absolute z-10 mt-1 w-full rounded-lg border border-surface-600 bg-surface-900 p-4 text-center text-surface-400 shadow-xl">
		No se encontraron cartas
	</div>
	{/if}
</div>
