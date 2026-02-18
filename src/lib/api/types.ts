// Auth request/response types (matching BFF schemas)

// Card condition enum
export type CardCondition =
	| 'mint'
	| 'near_mint'
	| 'lightly_played'
	| 'moderately_played'
	| 'heavily_played'
	| 'damaged';

export interface LoginRequest {
	email: string;
	password: string;
}

export interface RegisterRequest {
	email: string;
	password: string;
	full_name?: string;
}

export interface RefreshTokenRequest {
	refresh_token: string;
}

export interface ChangePasswordRequest {
	current_password: string;
	new_password: string;
}

export interface TokenResponse {
	access_token: string;
	refresh_token: string;
	token_type: string;
	expires_in: number;
}

export interface UserResponse {
	id: string;
	user_id: string;
	tenant_id: string;
	email: string;
	full_name: string | null;
	role: string;
	is_active: boolean;
	is_verified: boolean;
	created_at: string;
	last_login_at: string | null;
}

// Library types

export interface LibraryItem {
	id: string;
	catalog_card_id: string;
	card_name: string;
	image_uri: string | null;
	quantity: number;
	condition: string | null;
	language: string | null;
	is_foil: boolean;
	location_id: string | null;
	location_name: string | null;
	deck_id: string | null;
	deck_name: string | null;
	deck_location_name: string | null;
	created_at: string;
	updated_at: string;
}

export interface AddLibraryItemRequest {
	catalog_card_id: string; // Required: Catalog card ID (e.g., Scryfall ID)
	quantity: number; // Required: 1-1000
	condition?: string; // Default: "near_mint"
	language?: string; // Default: "en"
	is_foil?: boolean; // Default: false
	location_id?: string | null; // Optional: location UUID
	deck_id?: string | null; // Optional: deck UUID (mutually exclusive with location_id)
}

export interface UpdateLibraryItemRequest {
	quantity?: number; // 1-1000
	condition?: string | null;
	language?: string | null;
	is_foil?: boolean;
	location_id?: string | null;
	deck_id?: string | null; // Optional: deck UUID (mutually exclusive with location_id)
}

export interface LibraryItemListResponse {
	items: LibraryItem[];
	total: number;
	page: number;
	limit: number;
}

export interface LibraryItemFilters {
	search?: string;
	condition?: string;
	is_foil?: boolean;
	set_code?: string;
	colors?: string;
	min_price?: number;
	max_price?: number;
	location_id?: string;
}

export interface Location {
	id: string;
	name: string;
	location_type: string;
	description: string | null;
	item_count: number;
	created_at: string;
	updated_at: string;
}

export interface CreateLocationRequest {
	name: string; // Required: 1-255 chars
	location_type: string; // Required: binder, box, sleeve, etc.
	description?: string | null; // Optional: max 1000 chars
}

export interface UpdateLocationRequest {
	name?: string; // 1-255 chars
	location_type?: string;
	description?: string | null;
}

export interface LibraryStats {
	total_items: number;
	total_cards: number;
	foil_items: number;
}

export interface DashboardResponse {
	stats: LibraryStats;
	recent_items: LibraryItem[];
	locations: Location[];
	popular_cards: { card_name: string; count: number }[];
}

// Error type

export interface ApiError {
	status: number;
	error: string;
	code: string;
	details?: string;
}

// Deck types

export interface Game {
	id: string;
	code: string;
	name: string;
	is_active: boolean;
}

export interface GameFormat {
	id: string;
	game_id: string;
	code: string;
	name: string;
	is_active: boolean;
}

export interface GameListResponse {
	items: Game[];
}

export interface FormatListResponse {
	items: GameFormat[];
}

export interface Deck {
	id: string;
	name: string;
	game_id: string;
	format_id: string | null;
	description: string | null;
	location_id: string | null;
	commander_id: string | null;
	card_count: number;
	is_archived: boolean;
	created_at: string;
	updated_at: string;
}

export interface CreateDeckRequest {
	name: string;
	game_id: string;
	format_id?: string | null;
	description?: string | null;
	location_id?: string | null;
	commander_id?: string | null;
}

export interface UpdateDeckRequest {
	name?: string;
	description?: string | null;
	location_id?: string | null;
	format_id?: string | null;
	is_archived?: boolean;
}

export interface DeckListResponse {
	items: Deck[];
	total: number;
}

export interface DeckStats {
	deck_id: string;
	name: string;
	card_count: number;
	item_count: number;
	actual_card_count: number;
	location_id: string | null;
	is_archived: boolean;
}

// Card search types (for scan feature)

export interface CardSearchResult {
	name: string;
	print_count: number;
	representative_id: string;
	representative_set: string | null;
	image_uri: string | null;
}

export interface CardSearchNamesResponse {
	items: CardSearchResult[];
	total: number;
	query: string;
}

export interface CardVersion {
	id: string;
	set_code: string;
	set_name: string | null;
	collector_number: string;
	rarity: string | null;
	released_at: string | null;
	image_uri: string | null;
	price_usd: number | null;
	price_usd_foil: number | null;
}

export interface CardVersionsResponse {
	name: string;
	total: number;
	versions: CardVersion[];
}

// Semantic search types

export interface SemanticSearchResult {
	id: string;
	canonical_name: string;
	set_code: string | null;
	collector_number: string | null;
	rarity: string | null;
	type_line: string | null;
	mana_cost: string | null;
	image_uri: string | null;
	similarity: number;
}

export interface SemanticSearchResponse {
	query: string;
	results: SemanticSearchResult[];
	total: number;
	metadata: { search_type: string };
}

export interface CollectionPrinting {
	id: string;
	set_code: string | null;
	set_name: string | null;
	collector_number: string | null;
	rarity: string | null;
	quantity: number;
	condition: string | null;
	is_foil: boolean;
	location_id: string | null;
	location_name: string | null;
	deck_id: string | null;
	deck_name: string | null;
	image_uri: string | null;
}

export interface CollectionSearchResult {
	canonical_name: string;
	similarity: number;
	type_line: string | null;
	mana_cost: string | null;
	colors: string[];
	oracle_text: string | null;
	printings: CollectionPrinting[];
	total_quantity: number;
	total_printings: number;
}

export interface CollectionSearchResponse {
	query: string;
	results: CollectionSearchResult[];
	total: number;
	metadata: { search_type: string };
}
