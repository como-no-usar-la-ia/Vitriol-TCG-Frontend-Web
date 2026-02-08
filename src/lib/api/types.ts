// Auth request/response types (matching BFF schemas)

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

// Library types (for future phases)

export interface LibraryItem {
	id: string;
	catalog_card_id: string;
	card_name: string;
	quantity: number;
	condition: string;
	language: string;
	is_foil: boolean;
	location_id: string | null;
	location_name: string | null;
	created_at: string;
	updated_at: string;
}

export interface LibraryItemListResponse {
	items: LibraryItem[];
	total: number;
	page: number;
	limit: number;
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
