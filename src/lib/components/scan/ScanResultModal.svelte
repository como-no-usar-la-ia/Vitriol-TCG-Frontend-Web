<script lang="ts">
	import { X, Loader2, AlertCircle, ChevronRight } from 'lucide-svelte';
	import type { Location, Deck, CardSearchResult, CardVersion, AddLibraryItemRequest } from '$lib/api/types';
	import { api } from '$lib/api/client';
	import CardMatchList from './CardMatchList.svelte';
	import QuickAddForm from './QuickAddForm.svelte';

	interface Props {
		open: boolean;
		/** OCR extracted text */
		ocrText: string;
		/** Captured image data URL */
		imageDataUrl: string | null;
		/** Available locations */
		locations: Location[];
		/** Available decks */
		decks: Deck[];
		/** Called when item is successfully added */
		onItemAdded: () => void;
		/** Close modal */
		onClose: () => void;
		/** Scan another card */
		onScanAnother?: () => void;
	}

	let {
		open,
		ocrText,
		imageDataUrl,
		locations,
		decks,
		onItemAdded,
		onClose,
		onScanAnother
	}: Props = $props();

	// Search state
	let searchQuery = $state('');
	let searchResults = $state<CardSearchResult[]>([]);
	let searchLoading = $state(false);
	let searchError = $state<string | null>(null);

	// Selection state
	let selectedCard = $state<CardSearchResult | null>(null);
	let selectedVersion = $state<CardVersion | null>(null);
	let versions = $state<CardVersion[]>([]);
	let versionsLoading = $state(false);
	let versionsError = $state<string | null>(null);

	// View state: 'search' | 'versions' | 'form'
	let viewState = $state<'search' | 'versions' | 'form'>('search');

	// Initialize search when modal opens with OCR text
	$effect(() => {
		if (open && ocrText) {
			searchQuery = ocrText;
			searchCards(ocrText);
		}
	});

	// Reset state when modal closes
	$effect(() => {
		if (!open) {
			searchQuery = '';
			searchResults = [];
			searchError = null;
			selectedCard = null;
			selectedVersion = null;
			versions = [];
			versionsError = null;
			viewState = 'search';
		}
	});

	async function searchCards(query: string) {
		if (query.length < 2) {
			searchResults = [];
			return;
		}

		searchLoading = true;
		searchError = null;

		try {
			const params = new URLSearchParams({ q: query, limit: '10' });
			const response = await api.get<{
				items: CardSearchResult[];
				total: number;
				query: string;
			}>(`/search/names?${params}`);

			searchResults = response.items || [];

			// Auto-select if single result
			if (searchResults.length === 1) {
				selectCard(searchResults[0]);
			} else if (searchResults.length === 0) {
				searchError = `No se encontraron cartas para "${query}"`;
			}
		} catch (error: any) {
			console.error('[ScanResultModal] Search error:', error);
			searchError = error?.error || error?.message || 'Error al buscar cartas';
			searchResults = [];
		} finally {
			searchLoading = false;
		}
	}

	async function selectCard(card: CardSearchResult) {
		selectedCard = card;
		viewState = 'versions';
		versionsLoading = true;
		versionsError = null;
		versions = [];

		try {
			const params = new URLSearchParams({ name: card.name });
			const response = await api.get<{
				name: string;
				total: number;
				versions: CardVersion[];
			}>(`/search/versions?${params}`);

			versions = response.versions || [];

			// Auto-select if single version
			if (versions.length === 1) {
				selectVersion(versions[0]);
			}
		} catch (error: any) {
			console.error('[ScanResultModal] Versions error:', error);
			versionsError = error?.error || error?.message || 'Error al obtener versiones';
		} finally {
			versionsLoading = false;
		}
	}

	function selectVersion(version: CardVersion) {
		selectedVersion = version;
		viewState = 'form';
	}

	function goBackToSearch() {
		selectedCard = null;
		selectedVersion = null;
		versions = [];
		viewState = 'search';
	}

	function goBackToVersions() {
		selectedVersion = null;
		viewState = 'versions';
	}

	async function handleSubmit(data: AddLibraryItemRequest) {
		await api.post('/library/items', data);
		onItemAdded();
	}

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			onClose();
		}
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-end justify-center bg-black/50"
		onclick={handleBackdropClick}
		role="dialog"
		aria-modal="true"
	>
		<div
			class="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl bg-surface-900 shadow-xl"
		>
			<!-- Header -->
			<div class="sticky top-0 z-10 flex items-center justify-between border-b border-surface-700 bg-surface-900 p-4">
				<div>
					<h2 class="text-lg font-bold text-white">
						{#if viewState === 'form'}
							Agregar Carta
						{:else if viewState === 'versions'}
							Seleccionar Versión
						{:else}
							Resultados del Escaneo
						{/if}
					</h2>
					{#if searchQuery && viewState === 'search'}
						<p class="text-sm text-surface-400">OCR: "{searchQuery}"</p>
					{/if}
				</div>
				<button
					onclick={onClose}
					class="text-surface-400 hover:text-surface-200"
					aria-label="Cerrar"
				>
					<X size={24} />
				</button>
			</div>

			<!-- Content -->
			<div class="p-4">
				<!-- Search view -->
				{#if viewState === 'search'}
					<!-- Show captured image preview -->
					{#if imageDataUrl}
						<div class="mb-4 flex justify-center">
							<img
								src={imageDataUrl}
								alt="Carta escaneada"
								class="h-40 rounded-lg object-cover shadow-lg"
							/>
						</div>
					{/if}

					<!-- Manual search input -->
					<div class="mb-4">
						<label class="mb-2 block text-sm text-surface-300">
							Buscar carta
						</label>
						<input
							type="text"
							bind:value={searchQuery}
							onkeydown={(e) => e.key === 'Enter' && searchCards(searchQuery)}
							placeholder="Nombre de la carta..."
							class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white placeholder-surface-500"
						/>
					</div>

					<!-- Search results -->
					<CardMatchList
						cards={searchResults}
						selectedCard={selectedCard}
						onSelect={selectCard}
						loading={searchLoading}
						error={searchError}
						query={searchQuery}
					/>

					<!-- Scan another button -->
					{#if onScanAnother}
						<button
							type="button"
							onclick={onScanAnother}
							class="mt-4 w-full rounded-lg border border-surface-600 bg-surface-800 py-3 text-center text-surface-300 hover:bg-surface-700"
						>
							Escanear otra carta
						</button>
					{/if}
				{/if}

				<!-- Versions view -->
				{#if viewState === 'versions' && selectedCard}
					<!-- Back button -->
					<button
						type="button"
						onclick={goBackToSearch}
						class="mb-4 text-sm text-primary-400 hover:underline"
					>
						← Volver a búsqueda
					</button>

					<!-- Card name header -->
					<div class="mb-4">
						<h3 class="text-xl font-bold text-white">{selectedCard.name}</h3>
						<p class="text-sm text-surface-400">
							{versions.length} versiones disponibles
						</p>
					</div>

					{#if versionsLoading}
						<div class="flex items-center justify-center gap-2 py-8">
							<Loader2 size={20} class="animate-spin text-primary-500" />
							<span class="text-surface-300">Cargando versiones...</span>
						</div>
					{:else if versionsError}
						<div class="flex items-center gap-2 rounded-lg border border-red-600/50 bg-red-900/20 p-4 text-red-400">
							<AlertCircle size={20} />
							<span>{versionsError}</span>
						</div>
					{:else}
						<!-- Versions list -->
						<div class="max-h-64 overflow-y-auto rounded-lg border border-surface-600">
							{#each versions as version (version.id)}
								<button
									type="button"
									onclick={() => selectVersion(version)}
									class="flex w-full items-center gap-3 border-b border-surface-700 p-3 text-left last:border-b-0 hover:bg-surface-700/50"
								>
									{#if version.image_uri}
										<img
											src={version.image_uri}
											alt={selectedCard.name}
											class="h-14 w-10 rounded object-cover"
										/>
									{/if}
									<div class="min-w-0 flex-1">
										<p class="font-medium text-white">
											{#if version.set_name}
												{version.set_name}
											{:else}
												<span class="uppercase">{version.set_code}</span>
											{/if}
										</p>
										<div class="flex items-center gap-2 text-xs text-surface-400">
											{#if version.rarity}
												<span class="capitalize">{version.rarity}</span>
											{/if}
											<span>#{version.collector_number}</span>
											{#if version.released_at}
												<span>{version.released_at.slice(0, 4)}</span>
											{/if}
										</div>
										{#if version.price_usd}
											<p class="text-sm font-medium text-green-400">${version.price_usd.toFixed(2)}</p>
										{/if}
									</div>
									<ChevronRight size={18} class="text-surface-400" />
								</button>
							{/each}
						</div>
					{/if}
				{/if}

				<!-- Form view -->
				{#if viewState === 'form' && selectedCard && selectedVersion}
					<!-- Back button -->
					<button
						type="button"
						onclick={goBackToVersions}
						class="mb-4 text-sm text-primary-400 hover:underline"
					>
						← Volver a versiones
					</button>

					<QuickAddForm
						cardName={selectedCard.name}
						cardVersion={selectedVersion}
						imageUrl={selectedVersion.image_uri}
						{locations}
						{decks}
						onSubmit={handleSubmit}
						onCancel={onClose}
						onChangeCard={goBackToSearch}
					/>
				{/if}
			</div>
		</div>
	</div>
{/if}
