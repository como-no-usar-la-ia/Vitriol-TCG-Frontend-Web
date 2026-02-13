<script lang="ts">
	import { Search, ChevronRight, Loader2, AlertCircle, Layers, ChevronDown } from 'lucide-svelte';
	import { api } from '$lib/api/client';

	interface Props {
		onCardSelect: (cardId: string, cardName: string) => void;
		disabled?: boolean;
	}

	let { onCardSelect, disabled = false }: Props = $props();

	// Search state
	let query = $state('');
	let uniqueNames = $state<Array<{
		name: string;
		print_count: number;
		representative_id: string;
		representative_set: string | null;
		image_uri: string | null;
	}>>([]);
	let loadingNames = $state(false);
	let showNamesDropdown = $state(false);
	let selectedNameIndex = $state(-1);
	let searchError = $state<string | null>(null);

	// Selected card and versions state
	let selectedCardName = $state('');
	let versions = $state<Array<{
		id: string;
		set_code: string;
		set_name: string | null;
		collector_number: string;
		rarity: string | null;
		released_at: string | null;
		image_uri: string | null;
		price_usd: number | null;
		price_usd_foil: number | null;
	}>>([]);
	let loadingVersions = $state(false);
	let showVersionsDropdown = $state(false);
	let versionsError = $state<string | null>(null);

	// Timeout for debounce
	let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

	// Step 1: Search unique names
	async function searchUniqueNames() {
		if (query.length < 2) {
			uniqueNames = [];
			showNamesDropdown = false;
			searchError = null;
			return;
		}

		loadingNames = true;
		showNamesDropdown = true;
		selectedNameIndex = -1;
		searchError = null;

		try {
			const params = new URLSearchParams({ q: query, limit: '10' });
			const response = await api.get<{
				items: typeof uniqueNames;
				total: number;
				query: string;
			}>(`/search/names?${params}`);

			uniqueNames = response.items || [];
		} catch (error: any) {
			console.error('Error searching card names:', error);
			searchError = error?.error || error?.message || 'Error al buscar cartas';
			uniqueNames = [];
		} finally {
			loadingNames = false;
		}
	}

	// Step 2: When a name is selected, fetch all versions
	async function selectCardName(cardName: string) {
		selectedCardName = cardName;
		query = cardName;
		showNamesDropdown = false;
		uniqueNames = [];
		searchError = null;

		// Now fetch versions
		loadingVersions = true;
		showVersionsDropdown = true;
		versionsError = null;
		versions = [];

		try {
			const params = new URLSearchParams({ name: cardName });
			const response = await api.get<{
				name: string;
				total: number;
				versions: typeof versions;
			}>(`/search/versions?${params}`);

			versions = response.versions || [];

			// If only one version, auto-select it
			if (versions.length === 1) {
				selectVersion(versions[0]);
			}
		} catch (error: any) {
			console.error('Error fetching card versions:', error);
			versionsError = error?.error || error?.message || 'Error al obtener versiones';
		} finally {
			loadingVersions = false;
		}
	}

	// Step 3: When a version is selected, call onCardSelect
	function selectVersion(version: typeof versions[0]) {
		showVersionsDropdown = false;
		versions = [];
		onCardSelect(version.id, selectedCardName);
	}

	// Debounce search
	$effect(() => {
		const currentQuery = query;

		if (timeoutHandle) {
			clearTimeout(timeoutHandle);
		}

		// If we have a selected name and query matches it, don't re-search
		if (selectedCardName && currentQuery.toLowerCase() === selectedCardName.toLowerCase()) {
			return;
		}

		// Clear selected name if query changes
		if (selectedCardName && currentQuery.toLowerCase() !== selectedCardName.toLowerCase()) {
			selectedCardName = '';
			showVersionsDropdown = false;
			versions = [];
		}

		if (currentQuery.length >= 2) {
			timeoutHandle = setTimeout(() => {
				searchUniqueNames();
			}, 300);
		} else {
			uniqueNames = [];
			showNamesDropdown = false;
			searchError = null;
		}

		return () => {
			if (timeoutHandle) clearTimeout(timeoutHandle);
		};
	});

	function handleKeydown(e: KeyboardEvent) {
		// Handle names dropdown
		if (showNamesDropdown && uniqueNames.length > 0) {
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				selectedNameIndex = Math.min(selectedNameIndex + 1, uniqueNames.length - 1);
			} else if (e.key === 'ArrowUp') {
				e.preventDefault();
				selectedNameIndex = Math.max(selectedNameIndex - 1, -1);
			} else if (e.key === 'Enter' && selectedNameIndex >= 0) {
				e.preventDefault();
				selectCardName(uniqueNames[selectedNameIndex].name);
			} else if (e.key === 'Escape') {
				showNamesDropdown = false;
				uniqueNames = [];
			}
			return;
		}

		// Handle versions dropdown
		if (showVersionsDropdown && versions.length > 0) {
			if (e.key === 'Escape') {
				showVersionsDropdown = false;
				versions = [];
			}
		}
	}

	function clearInput() {
		query = '';
		uniqueNames = [];
		showNamesDropdown = false;
		searchError = null;
		selectedCardName = '';
		showVersionsDropdown = false;
		versions = [];
		versionsError = null;
	}

	function formatPrice(price: number | null): string {
		if (price === null) return '';
		return `$${price.toFixed(2)}`;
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
				{#if loadingNames || loadingVersions}
					<Loader2 size={20} class="animate-spin" />
				{:else}
					✕
				{/if}
			</button>
		{/if}
	</div>

	<!-- Names Dropdown (Step 1) -->
	{#if showNamesDropdown && uniqueNames.length > 0}
		<div class="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-surface-600 bg-surface-900 shadow-xl">
			{#each uniqueNames as card, index (card.name)}
				<button
					type="button"
					onclick={() => selectCardName(card.name)}
					class="w-full px-4 py-3 text-left hover:bg-surface-700 focus:bg-surface-700 focus:outline-none {selectedNameIndex === index ? 'bg-surface-700' : ''}"
				>
					<div class="flex items-center justify-between gap-2">
						<span class="text-white">{card.name}</span>
						<div class="flex items-center gap-2 text-surface-400">
							{#if card.print_count > 1}
								<span class="flex items-center gap-1 text-xs">
									<Layers size={12} />
									{card.print_count}
								</span>
							{/if}
							{#if card.representative_set}
								<span class="text-xs uppercase">{card.representative_set}</span>
							{/if}
							<ChevronRight size={16} />
						</div>
					</div>
				</button>
			{/each}
		</div>
	{:else if showNamesDropdown && searchError}
		<div class="absolute z-20 mt-1 w-full rounded-lg border border-red-600 bg-red-900/20 p-4 text-center shadow-xl">
			<div class="flex items-center justify-center gap-2 text-red-400">
				<AlertCircle size={16} />
				<span class="text-sm">{searchError}</span>
			</div>
		</div>
	{:else if showNamesDropdown && query.length >= 2 && !loadingNames && uniqueNames.length === 0}
		<div class="absolute z-20 mt-1 w-full rounded-lg border border-surface-600 bg-surface-900 p-4 text-center text-surface-400 shadow-xl">
			No se encontraron cartas
		</div>
	{/if}

	<!-- Versions Dropdown (Step 2) -->
	{#if showVersionsDropdown && versions.length > 0}
		<!-- Backdrop to close dropdown -->
		<button
			type="button"
			class="fixed inset-0 z-20"
			onclick={() => { showVersionsDropdown = false; }}
			aria-label="Cerrar selector de versión"
		></button>

		<div class="absolute z-30 mt-1 max-h-80 w-full overflow-auto rounded-lg border border-primary-500 bg-surface-900 shadow-xl">
			<!-- Header -->
			<div class="sticky top-0 bg-surface-800 px-4 py-2 border-b border-surface-700">
				<p class="text-sm text-surface-300">
					<span class="font-semibold text-white">{selectedCardName}</span>
					<span class="text-surface-400"> - {versions.length} versiones</span>
				</p>
				<p class="text-xs text-surface-500">Selecciona el set específico</p>
			</div>

			<!-- Versions list -->
			{#each versions as version (version.id)}
				<button
					type="button"
					onclick={() => selectVersion(version)}
					class="w-full px-4 py-3 text-left hover:bg-surface-700 focus:bg-surface-700 focus:outline-none border-b border-surface-800 last:border-b-0"
				>
					<div class="flex items-center justify-between gap-3">
						<div class="flex-1 min-w-0">
							<p class="font-semibold text-white truncate">
								{#if version.set_name && version.set_name !== version.set_code}
									{version.set_name}
									<span class="ml-2 text-xs font-normal text-surface-500 uppercase">({version.set_code})</span>
								{:else}
									<span class="uppercase">{version.set_code}</span>
								{/if}
							</p>
							<div class="flex items-center gap-2 text-xs text-surface-400">
								{#if version.rarity}
									<span class="capitalize">{version.rarity}</span>
								{/if}
								<span>#{version.collector_number}</span>
							</div>
						</div>
						<div class="text-right flex-shrink-0">
							{#if version.price_usd}
								<p class="text-sm text-green-400">{formatPrice(version.price_usd)}</p>
							{:else if version.price_usd_foil}
								<p class="text-sm text-green-400">{formatPrice(version.price_usd_foil)} (foil)</p>
							{:else}
								<p class="text-xs text-surface-500">Sin precio</p>
							{/if}
							{#if version.released_at}
								<p class="text-xs text-surface-500">{version.released_at.slice(0, 4)}</p>
							{/if}
						</div>
						<ChevronDown size={16} class="text-surface-400 flex-shrink-0 -rotate-90" />
					</div>
				</button>
			{/each}
		</div>
	{:else if showVersionsDropdown && versionsError}
		<div class="absolute z-20 mt-1 w-full rounded-lg border border-red-600 bg-red-900/20 p-4 text-center shadow-xl">
			<div class="flex items-center justify-center gap-2 text-red-400">
				<AlertCircle size={16} />
				<span class="text-sm">{versionsError}</span>
			</div>
		</div>
	{:else if showVersionsDropdown && loadingVersions}
		<div class="absolute z-20 mt-1 w-full rounded-lg border border-primary-500 bg-surface-900 p-4 shadow-xl">
			<div class="flex items-center justify-center gap-2 text-surface-300">
				<Loader2 size={16} class="animate-spin" />
				<span class="text-sm">Cargando versiones...</span>
			</div>
		</div>
	{/if}
</div>
