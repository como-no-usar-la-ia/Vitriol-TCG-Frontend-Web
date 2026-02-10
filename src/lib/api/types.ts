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
	quantity: number;
	condition: string | null;
	language: string | null;
	is_foil: boolean;
	location_id: string | null;
	location_name: string | null;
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
}

export interface UpdateLibraryItemRequest {
	quantity?: number; // 1-1000
	condition?: string | null;
	language?: string | null;
	is_foil?: boolean;
	location_id?: string | null;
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
