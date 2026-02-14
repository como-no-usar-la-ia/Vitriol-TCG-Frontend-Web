import { writable, derived } from 'svelte/store';
import { api, setTokens } from '$lib/api/client';
import type {
	UserResponse,
	TokenResponse,
	LoginRequest,
	RegisterRequest
} from '$lib/api/types';

interface AuthState {
	user: UserResponse | null;
	accessToken: string | null;
	__REDACTADO_REFRESH_TOKEN__: string | null;
	isLoading: boolean;
	initialized: boolean;
}

const initial: AuthState = {
	user: null,
	accessToken: null,
	__REDACTADO_REFRESH_TOKEN__: null,
	isLoading: true,
	initialized: false
};

const store = writable<AuthState>(initial);

export const authStore = {
	subscribe: store.subscribe,

	async login(email: string, password: string): Promise<void> {
		const body: LoginRequest = { email, password };
		const tokens = await api.post<TokenResponse>('/auth/login', body);

		setTokens(tokens.access_token, tokens.refresh_token);
		localStorage.setItem('mtcg_access_token', tokens.access_token);
		localStorage.setItem('mtcg_refresh_token', tokens.refresh_token);

		// Try to get user info, but don't fail login if this fails
		let user: UserResponse | null = null;
		try {
			user = await api.get<UserResponse>('/auth/me');
			localStorage.setItem('mtcg_user', JSON.stringify(user));
		} catch (e) {
			console.error('Failed to fetch user info after login:', e);
			// Create minimal user object from token data
			user = {
				id: '',
				user_id: '',
				tenant_id: '',
				email: email,
				full_name: null,
				role: 'user',
				is_active: true,
				is_verified: false,
				created_at: new Date().toISOString(),
				last_login_at: null
			};
		}

		store.set({
			user,
			accessToken: tokens.access_token,
			__REDACTADO_REFRESH_TOKEN__: tokens.refresh_token,
			isLoading: false,
			initialized: true
		});
	},

	async register(
		email: string,
		password: string,
		fullName?: string
	): Promise<void> {
		const body: RegisterRequest = { email, password };
		if (fullName) body.full_name = fullName;
		await api.post('/auth/register', body);
	},

	async logout(): Promise<void> {
		try {
			await api.post('/auth/logout');
		} catch {
			// Ignore logout errors
		}
		setTokens(null, null);
		localStorage.removeItem('mtcg_access_token');
		localStorage.removeItem('mtcg_refresh_token');
		localStorage.removeItem('mtcg_user');
		store.set({ ...initial, isLoading: false, initialized: true });
	},

	async loadFromStorage(): Promise<void> {
		const access = localStorage.getItem('mtcg_access_token');
		const refresh = localStorage.getItem('mtcg_refresh_token');
		const userJson = localStorage.getItem('mtcg_user');

		if (!access || !refresh) {
			store.set({ ...initial, isLoading: false, initialized: true });
			return;
		}

		setTokens(access, refresh);

		// Optimistically set user from cache
		let cachedUser: UserResponse | null = null;
		if (userJson) {
			try {
				cachedUser = JSON.parse(userJson);
			} catch {
				// Invalid JSON, ignore
			}
		}

		store.set({
			user: cachedUser,
			accessToken: access,
			__REDACTADO_REFRESH_TOKEN__: refresh,
			isLoading: true,
			initialized: false
		});

		try {
			const user = await api.get<UserResponse>('/auth/me');
			localStorage.setItem('mtcg_user', JSON.stringify(user));
			store.set({
				user,
				accessToken: access,
				__REDACTADO_REFRESH_TOKEN__: refresh,
				isLoading: false,
				initialized: true
			});
		} catch {
			// Token expired or invalid - clear everything
			setTokens(null, null);
			localStorage.removeItem('mtcg_access_token');
			localStorage.removeItem('mtcg_refresh_token');
			localStorage.removeItem('mtcg_user');
			store.set({ ...initial, isLoading: false, initialized: true });
		}
	},

	async fetchCurrentUser(): Promise<void> {
		const user = await api.get<UserResponse>('/auth/me');
		localStorage.setItem('mtcg_user', JSON.stringify(user));
		store.update((s) => ({ ...s, user }));
	}
};

export const isAuthenticated = derived(
	store,
	($s) => !!$s.accessToken && !!$s.user
);

export const currentUser = derived(store, ($s) => $s.user);

export const authLoading = derived(store, ($s) => $s.isLoading);

export const authInitialized = derived(store, ($s) => $s.initialized);
