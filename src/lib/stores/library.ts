import { writable, derived, get } from 'svelte/store';
import { api, getErrorMessage, isNetworkError } from '$lib/api/client';
import { showSuccess, showError, showWarning } from '$lib/stores/ui';
import type {
	LibraryItem,
	LibraryItemListResponse,
	LibraryItemFilters,
	AddLibraryItemRequest,
	UpdateLibraryItemRequest,
	LibraryStats,
	Location,
	CreateLocationRequest,
	UpdateLocationRequest
} from '$lib/api/types';

interface LibraryState {
	items: LibraryItem[];
	total: number;
	page: number;
	limit: number;
	filters: LibraryItemFilters;
	stats: LibraryStats | null;
	locations: Location[];
	isLoading: boolean;
	isLoadingStats: boolean;
}

const initial: LibraryState = {
	items: [],
	total: 0,
	page: 1,
	limit: 20,
	filters: {},
	stats: null,
	locations: [],
	isLoading: false,
	isLoadingStats: false
};

const store = writable<LibraryState>(initial);

export const libraryStore = {
	subscribe: store.subscribe,

	async fetchItems(page?: number, filters?: LibraryItemFilters, append = false): Promise<void> {
		const state = get(store);
		const currentPage = page !== undefined ? page : state.page;
		const currentFilters = filters !== undefined ? filters : state.filters;

		store.update((s) => ({ ...s, isLoading: true, page: currentPage, filters: currentFilters }));

		try {
			const params = new URLSearchParams({
				page: currentPage.toString(),
				limit: state.limit.toString()
			});

			// Add filters to params
			if (currentFilters.search) params.set('search', currentFilters.search);
			if (currentFilters.condition) params.set('condition', currentFilters.condition);
			if (currentFilters.is_foil !== undefined)
				params.set('is_foil', currentFilters.is_foil.toString());
			if (currentFilters.set_code) params.set('set_code', currentFilters.set_code);
			if (currentFilters.colors) params.set('colors', currentFilters.colors);
			if (currentFilters.min_price !== undefined)
				params.set('min_price', currentFilters.min_price.toString());
			if (currentFilters.max_price !== undefined)
				params.set('max_price', currentFilters.max_price.toString());
			if (currentFilters.location_id) params.set('location_id', currentFilters.location_id);

			const response = await api.get<LibraryItemListResponse>(
				`/library/items?${params.toString()}`
			);

			store.update((s) => ({
				...s,
				items: append && currentPage > 1 ? [...s.items, ...response.items] : response.items,
				total: response.total,
				page: response.page,
				limit: response.limit,
				isLoading: false
			}));
		} catch (error) {
			store.update((s) => ({ ...s, isLoading: false }));
			throw error;
		}
	},

	async loadMore(): Promise<boolean> {
		const state = get(store);
		const hasNextPage = state.page * state.limit < state.total;

		if (!hasNextPage || state.isLoading) {
			return false;
		}

		await this.fetchItems(state.page + 1, state.filters, true);
		return true;
	},

	async fetchStats(): Promise<void> {
		store.update((s) => ({ ...s, isLoadingStats: true }));
		try {
			const stats = await api.get<LibraryStats>('/library/stats');
			store.update((s) => ({ ...s, stats, isLoadingStats: false }));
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

	async createLocation(request: CreateLocationRequest): Promise<Location> {
		const location = await api.post<Location>('/library/locations', request);
		// Add to local store
		store.update((s) => ({
			...s,
			locations: [...s.locations, location]
		}));
		return location;
	},

	async updateLocation(id: string, request: UpdateLocationRequest): Promise<Location> {
		const location = await api.put<Location>(`/library/locations/${id}`, request);
		// Update in local store
		store.update((s) => ({
			...s,
			locations: s.locations.map((l) => (l.id === id ? location : l))
		}));
		return location;
	},

	async deleteLocation(id: string): Promise<void> {
		await api.delete(`/library/locations/${id}`);
		// Remove from local store
		store.update((s) => ({
			...s,
			locations: s.locations.filter((l) => l.id !== id)
		}));
	},

	async getLocation(id: string): Promise<Location> {
		return api.get<Location>(`/library/locations/${id}`);
	},

	async getLocationItems(id: string, page = 1, limit = 20): Promise<LibraryItemListResponse> {
		const params = new URLSearchParams({
			page: page.toString(),
			limit: limit.toString()
		});
		return api.get<LibraryItemListResponse>(`/library/locations/${id}/items?${params.toString()}`);
	},

	async getItem(id: string): Promise<LibraryItem> {
		return api.get<LibraryItem>(`/library/items/${id}`);
	},

	async addItem(request: AddLibraryItemRequest): Promise<LibraryItem> {
		try {
			const item = await api.post<LibraryItem>('/library/items', request);
			// Refresh list after adding
			await this.fetchItems();
			await this.fetchStats();
			showSuccess(`Carta agregada: ${item.card_name}`);
			return item;
		} catch (error) {
			if (isNetworkError(error)) {
				showError('Sin conexión. Verifica tu internet');
			} else {
				showError(getErrorMessage(error) || 'Error al agregar la carta');
			}
			throw error;
		}
	},

	async updateItem(id: string, request: UpdateLibraryItemRequest): Promise<LibraryItem> {
		try {
			const item = await api.put<LibraryItem>(`/library/items/${id}`, request);
			// Update item in local store
			store.update((s) => ({
				...s,
				items: s.items.map((i) => (i.id === id ? item : i))
			}));
			await this.fetchStats();
			showSuccess('Carta actualizada');
			return item;
		} catch (error) {
			if (isNetworkError(error)) {
				showError('Sin conexión. Los cambios no se guardaron');
			} else {
				showError(getErrorMessage(error) || 'Error al actualizar la carta');
			}
			throw error;
		}
	},

	async deleteItem(id: string): Promise<void> {
		try {
			await api.delete(`/library/items/${id}`);
			// Remove from local store
			store.update((s) => ({
				...s,
				items: s.items.filter((i) => i.id !== id),
				total: s.total - 1
			}));
			await this.fetchStats();
			showSuccess('Carta eliminada');
		} catch (error) {
			if (isNetworkError(error)) {
				showWarning('Sin conexión. La carta podría no haberse eliminado');
			} else {
				showError(getErrorMessage(error) || 'Error al eliminar la carta');
			}
			throw error;
		}
	},

	setFilters(filters: LibraryItemFilters): void {
		store.update((s) => ({ ...s, filters }));
	},

	clearFilters(): void {
		store.update((s) => ({ ...s, filters: {} }));
	},

	setPage(page: number): void {
		this.fetchItems(page);
	},

	reset(): void {
		store.set(initial);
	}
};

export const libraryItems = derived(store, ($s) => $s.items);
export const libraryTotal = derived(store, ($s) => $s.total);
export const libraryPage = derived(store, ($s) => $s.page);
export const libraryLimit = derived(store, ($s) => $s.limit);
export const libraryFilters = derived(store, ($s) => $s.filters);
export const libraryStats = derived(store, ($s) => $s.stats);
export const libraryLocations = derived(store, ($s) => $s.locations);
export const libraryLoading = derived(store, ($s) => $s.isLoading);
export const libraryStatsLoading = derived(store, ($s) => $s.isLoadingStats);
export const libraryTotalPages = derived(store, ($s) => Math.ceil($s.total / $s.limit));
export const libraryHasFilters = derived(store, ($s) => Object.keys($s.filters).length > 0);
