import { writable, get } from 'svelte/store';
import { searchCatalogSemantic, searchMyCollection, fetchGames } from '$lib/api/search';
import type {
	Game,
	SemanticSearchResult,
	CollectionSearchResult
} from '$lib/api/types';
import { getErrorMessage } from '$lib/api/client';

export type SearchScope = 'collection' | 'catalog';

interface SearchState {
	query: string;
	scope: SearchScope;
	gameId: string | undefined;
	games: Game[];
	catalogResults: SemanticSearchResult[];
	collectionResults: CollectionSearchResult[];
	isLoading: boolean;
	hasSearched: boolean;
	error: string | null;
}

const initial: SearchState = {
	query: '',
	scope: 'catalog',
	gameId: undefined,
	games: [],
	catalogResults: [],
	collectionResults: [],
	isLoading: false,
	hasSearched: false,
	error: null
};

const store = writable<SearchState>(initial);

export const searchStore = {
	subscribe: store.subscribe,

	async search(query?: string): Promise<void> {
		const state = get(store);
		const q = query !== undefined ? query : state.query;

		if (!q.trim()) {
			store.update((s) => ({
				...s,
				query: '',
				catalogResults: [],
				collectionResults: [],
				hasSearched: false,
				error: null
			}));
			return;
		}

		store.update((s) => ({ ...s, query: q, isLoading: true, error: null }));

		try {
			const currentState = get(store);
			if (currentState.scope === 'catalog') {
				const response = await searchCatalogSemantic(q, 20, currentState.gameId);
				store.update((s) => ({
					...s,
					catalogResults: response.results,
					isLoading: false,
					hasSearched: true
				}));
			} else {
				const response = await searchMyCollection(q, 20, currentState.gameId);
				store.update((s) => ({
					...s,
					collectionResults: response.results,
					isLoading: false,
					hasSearched: true
				}));
			}
		} catch (err) {
			store.update((s) => ({
				...s,
				isLoading: false,
				hasSearched: true,
				error: getErrorMessage(err)
			}));
		}
	},

	setScope(scope: SearchScope): void {
		const state = get(store);
		if (state.scope === scope) return;
		store.update((s) => ({
			...s,
			scope,
			catalogResults: [],
			collectionResults: [],
			hasSearched: false,
			error: null
		}));
		if (state.query.trim()) {
			// Re-search with the new scope
			searchStore.search();
		}
	},

	setGameFilter(gameId: string | undefined): void {
		const state = get(store);
		if (state.gameId === gameId) return;
		store.update((s) => ({ ...s, gameId }));
		if (state.query.trim()) {
			searchStore.search();
		}
	},

	async loadGames(): Promise<void> {
		try {
			const response = await fetchGames();
			store.update((s) => ({ ...s, games: response.items }));
		} catch {
			// Games list is non-critical, silently fail
		}
	},

	reset(): void {
		store.set(initial);
	}
};
