import { writable, derived, get } from 'svelte/store';
import { api, getErrorMessage, isNetworkError } from '$lib/api/client';
import { showSuccess, showError, showWarning } from '$lib/stores/ui';
import type {
	Deck,
	DeckListResponse,
	DeckStats,
	LibraryItem,
	LibraryItemListResponse,
	CreateDeckRequest,
	UpdateDeckRequest,
	Location
} from '$lib/api/types';

interface DeckState {
	decks: Deck[];
	total: number;
	selectedDeck: Deck | null;
	deckItems: LibraryItem[];
	deckStats: DeckStats | null;
	locations: Location[];
	isLoading: boolean;
	isLoadingItems: boolean;
	isLoadingStats: boolean;
}

const initial: DeckState = {
	decks: [],
	total: 0,
	selectedDeck: null,
	deckItems: [],
	deckStats: null,
	locations: [],
	isLoading: false,
	isLoadingItems: false,
	isLoadingStats: false
};

const store = writable<DeckState>(initial);

export const deckStore = {
	subscribe: store.subscribe,

	async fetchDecks(gameId?: string, includeArchived = false, locationId?: string): Promise<void> {
		store.update((s) => ({ ...s, isLoading: true }));

		try {
			const params = new URLSearchParams();
			if (gameId) params.set('game_id', gameId);
			if (includeArchived) params.set('include_archived', 'true');
			if (locationId) params.set('location_id', locationId);

			const queryString = params.toString();
			const url = queryString ? `/decks?${queryString}` : '/decks';

			const response = await api.get<DeckListResponse>(url);

			store.update((s) => ({
				...s,
				decks: response.items,
				total: response.total,
				isLoading: false
			}));
		} catch (error) {
			store.update((s) => ({ ...s, isLoading: false }));
			throw error;
		}
	},

	async fetchDeck(deckId: string): Promise<Deck> {
		store.update((s) => ({ ...s, isLoading: true }));

		try {
			const deck = await api.get<Deck>(`/decks/${deckId}`);
			store.update((s) => ({ ...s, selectedDeck: deck, isLoading: false }));
			return deck;
		} catch (error) {
			store.update((s) => ({ ...s, isLoading: false }));
			throw error;
		}
	},

	async createDeck(request: CreateDeckRequest): Promise<Deck> {
		try {
			const deck = await api.post<Deck>('/decks', request);
			// Add to local store
			store.update((s) => ({
				...s,
				decks: [...s.decks, deck],
				total: s.total + 1
			}));
			showSuccess(`Mazo "${deck.name}" creado`);
			return deck;
		} catch (error) {
			if (isNetworkError(error)) {
				showError('Sin conexión. Verifica tu internet');
			} else {
				showError(getErrorMessage(error) || 'Error al crear el mazo');
			}
			throw error;
		}
	},

	async updateDeck(deckId: string, request: UpdateDeckRequest): Promise<Deck> {
		try {
			const deck = await api.patch<Deck>(`/decks/${deckId}`, request);
			// Update in local store
			store.update((s) => ({
				...s,
				decks: s.decks.map((d) => (d.id === deckId ? deck : d)),
				selectedDeck: s.selectedDeck?.id === deckId ? deck : s.selectedDeck
			}));
			showSuccess('Mazo actualizado');
			return deck;
		} catch (error) {
			if (isNetworkError(error)) {
				showError('Sin conexión. Los cambios no se guardaron');
			} else {
				showError(getErrorMessage(error) || 'Error al actualizar el mazo');
			}
			throw error;
		}
	},

	async deleteDeck(deckId: string): Promise<void> {
		try {
			await api.delete(`/decks/${deckId}`);
			// Remove from local store
			store.update((s) => ({
				...s,
				decks: s.decks.filter((d) => d.id !== deckId),
				total: s.total - 1,
				selectedDeck: s.selectedDeck?.id === deckId ? null : s.selectedDeck
			}));
			showSuccess('Mazo eliminado');
		} catch (error) {
			if (isNetworkError(error)) {
				showWarning('Sin conexión. El mazo podría no haberse eliminado');
			} else {
				showError(getErrorMessage(error) || 'Error al eliminar el mazo');
			}
			throw error;
		}
	},

	async fetchDeckItems(deckId: string, page = 1, limit = 50): Promise<void> {
		store.update((s) => ({ ...s, isLoadingItems: true }));

		try {
			const params = new URLSearchParams({
				page: page.toString(),
				limit: limit.toString()
			});

			const response = await api.get<LibraryItemListResponse>(
				`/decks/${deckId}/items?${params.toString()}`
			);

			store.update((s) => ({
				...s,
				deckItems: response.items,
				isLoadingItems: false
			}));
		} catch (error) {
			store.update((s) => ({ ...s, isLoadingItems: false }));
			throw error;
		}
	},

	async fetchDeckStats(deckId: string): Promise<void> {
		store.update((s) => ({ ...s, isLoadingStats: true }));

		try {
			const stats = await api.get<DeckStats>(`/decks/${deckId}/stats`);
			store.update((s) => ({ ...s, deckStats: stats, isLoadingStats: false }));
		} catch (error) {
			store.update((s) => ({ ...s, isLoadingStats: false }));
			throw error;
		}
	},

	async fetchLocations(): Promise<void> {
		try {
			const locations = await api.get<Location[]>('/library/locations');
			store.update((s) => ({ ...s, locations }));
		} catch (error) {
			throw error;
		}
	},

	async fetchDecksByLocation(locationId: string): Promise<Deck[]> {
		try {
			const params = new URLSearchParams();
			params.set('location_id', locationId);

			const response = await api.get<DeckListResponse>(`/decks?${params.toString()}`);
			return response.items;
		} catch (error) {
			throw error;
		}
	},

	setSelectedDeck(deck: Deck | null): void {
		store.update((s) => ({ ...s, selectedDeck: deck }));
	},

	clearDeckItems(): void {
		store.update((s) => ({ ...s, deckItems: [], deckStats: null }));
	},

	reset(): void {
		store.set(initial);
	}
};

// Derived stores
export const decks = derived(store, ($s) => $s.decks);
export const decksTotal = derived(store, ($s) => $s.total);
export const selectedDeck = derived(store, ($s) => $s.selectedDeck);
export const deckItems = derived(store, ($s) => $s.deckItems);
export const deckStats = derived(store, ($s) => $s.deckStats);
export const deckLocations = derived(store, ($s) => $s.locations);
export const decksLoading = derived(store, ($s) => $s.isLoading);
export const deckItemsLoading = derived(store, ($s) => $s.isLoadingItems);
export const deckStatsLoading = derived(store, ($s) => $s.isLoadingStats);

// Active decks (not archived)
export const activeDecks = derived(store, ($s) => $s.decks.filter((d) => !d.is_archived));
