import { api } from './client';
import type {
	SemanticSearchResponse,
	CollectionSearchResponse,
	GameListResponse
} from './types';

export async function searchCatalogSemantic(
	query: string,
	limit = 20,
	gameId?: string
): Promise<SemanticSearchResponse> {
	const params = new URLSearchParams({ q: query, limit: limit.toString() });
	if (gameId) params.set('game_id', gameId);
	return api.get<SemanticSearchResponse>(`/search/semantic?${params}`);
}

export async function searchMyCollection(
	query: string,
	limit = 20,
	gameId?: string
): Promise<CollectionSearchResponse> {
	const params = new URLSearchParams({ q: query, limit: limit.toString() });
	if (gameId) params.set('game_id', gameId);
	return api.get<CollectionSearchResponse>(`/search/my-collection?${params}`);
}

export async function fetchGames(): Promise<GameListResponse> {
	return api.get<GameListResponse>('/games');
}
