import type { ApiError } from './types';
import { config } from '$lib/config';

// Use configured API URL (from environment or default)
const BASE_URL = config.apiUrl;

let accessToken: string | null = null;
let __REDACTADO_REFRESH_TOKEN__: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

export function setTokens(access: string | null, refresh: string | null) {
	accessToken = access;
	__REDACTADO_REFRESH_TOKEN__ = refresh;
}

export function getAccessToken(): string | null {
	return accessToken;
}

export function getRefreshToken(): string | null {
	return __REDACTADO_REFRESH_TOKEN__;
}

async function parseError(response: Response): Promise<ApiError> {
	try {
		const body = await response.json();

		let errorMessage: string;
		let errorCode: string;

		if (body.detail && typeof body.detail === 'object') {
			if (Array.isArray(body.detail)) {
				// Formato Pydantic 422: {detail: [{loc: [...], msg: "...", type: "..."}]}
				// Extraemos el msg del primer error, limpiando el prefijo "Value error, "
				const rawMsg: string = body.detail[0]?.msg || response.statusText;
				errorMessage = rawMsg.replace(/^Value error,\s*/i, '');
				errorCode = body.detail[0]?.type || 'VALIDATION_ERROR';
			} else {
				// Formato BFF: {detail: {error: "msg", code: "code"}}
				errorMessage = body.detail.error || response.statusText;
				errorCode = body.detail.code || 'UNKNOWN_ERROR';
			}
		} else {
			// Formato directo: {error: "msg", code: "code"}
			errorMessage = body.error || response.statusText;
			errorCode = body.code || 'UNKNOWN_ERROR';
		}

		return {
			status: response.status,
			error: errorMessage || response.statusText || 'Error desconocido',
			code: errorCode,
			details: body.details
		};
	} catch {
		return {
			status: response.status,
			error: response.statusText || 'Error desconocido',
			code: 'UNKNOWN_ERROR'
		};
	}
}

async function doRefresh(): Promise<boolean> {
	if (!__REDACTADO_REFRESH_TOKEN__) return false;
	try {
		const res = await fetch(`${BASE_URL}/auth/refresh`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ refresh_token: __REDACTADO_REFRESH_TOKEN__ })
		});
		if (!res.ok) return false;
		const data = await res.json();
		accessToken = data.access_token;
		__REDACTADO_REFRESH_TOKEN__ = data.refresh_token;
		localStorage.setItem('mtcg_access_token', data.access_token);
		localStorage.setItem('mtcg_refresh_token', data.refresh_token);
		return true;
	} catch {
		return false;
	}
}

async function __REDACTADO_REFRESH_TOKEN__s(): Promise<boolean> {
	// Deduplicate: if a refresh is already in progress, reuse it
	if (refreshPromise) return refreshPromise;
	refreshPromise = doRefresh().finally(() => {
		refreshPromise = null;
	});
	return refreshPromise;
}

async function request<T>(
	method: string,
	path: string,
	body?: unknown,
	retry = true
): Promise<T> {
	const headers: Record<string, string> = {
		'Content-Type': 'application/json',
		'ngrok-skip-browser-warning': 'true'
	};
	if (accessToken) {
		headers['Authorization'] = `Bearer ${accessToken}`;
	}

	// Debug: log request details
	console.log(`[API] ${method} ${path}`, {
		hasToken: !!accessToken,
		tokenLength: accessToken?.length,
		origin: typeof window !== 'undefined' ? window.location.origin : 'unknown'
	});

	const res = await fetch(`${BASE_URL}${path}`, {
		method,
		headers,
		body: body !== undefined ? JSON.stringify(body) : undefined
	});

	if (res.status === 401 && retry && __REDACTADO_REFRESH_TOKEN__) {
		const refreshed = await __REDACTADO_REFRESH_TOKEN__s();
		if (refreshed) {
			return request<T>(method, path, body, false);
		}
		// Refresh failed, clear auth
		accessToken = null;
		__REDACTADO_REFRESH_TOKEN__ = null;
		localStorage.removeItem('mtcg_access_token');
		localStorage.removeItem('mtcg_refresh_token');
		localStorage.removeItem('mtcg_user');
		window.location.href = '/login';
		throw await parseError(res);
	}

	if (!res.ok) {
		throw await parseError(res);
	}

	if (res.status === 204) {
		return undefined as T;
	}

	return res.json();
}

export const api = {
	get<T>(path: string): Promise<T> {
		return request<T>('GET', path);
	},
	post<T>(path: string, body?: unknown): Promise<T> {
		return request<T>('POST', path, body);
	},
	put<T>(path: string, body?: unknown): Promise<T> {
		return request<T>('PUT', path, body);
	},
	patch<T>(path: string, body?: unknown): Promise<T> {
		return request<T>('PATCH', path, body);
	},
	delete(path: string): Promise<void> {
		return request<void>('DELETE', path);
	}
};

// Error type helpers
export function isNetworkError(error: unknown): boolean {
	if (error instanceof TypeError && error.message.includes('fetch')) {
		return true;
	}
	return false;
}

export function isServerError(error: unknown): error is ApiError {
	return typeof error === 'object' && error !== null && 'status' in error && (error as ApiError).status >= 500;
}

export function isNotFoundError(error: unknown): error is ApiError {
	return typeof error === 'object' && error !== null && 'status' in error && (error as ApiError).status === 404;
}

export function isUnauthorizedError(error: unknown): error is ApiError {
	return typeof error === 'object' && error !== null && 'status' in error && (error as ApiError).status === 401;
}

export function getErrorMessage(error: unknown): string {
	if (isNetworkError(error)) {
		return 'Sin conexión a internet';
	}
	if (typeof error === 'object' && error !== null && 'error' in error) {
		return (error as ApiError).error;
	}
	if (error instanceof Error) {
		return error.message;
	}
	return 'Error desconocido';
}

export type ErrorType = 'network' | 'server' | 'not-found' | 'unauthorized' | 'validation' | 'generic';

export function getErrorType(error: unknown): ErrorType {
	if (isNetworkError(error)) return 'network';
	if (isServerError(error)) return 'server';
	if (isNotFoundError(error)) return 'not-found';
	if (isUnauthorizedError(error)) return 'unauthorized';
	if (typeof error === 'object' && error !== null && 'status' in error && (error as ApiError).status === 400) {
		return 'validation';
	}
	return 'generic';
}
