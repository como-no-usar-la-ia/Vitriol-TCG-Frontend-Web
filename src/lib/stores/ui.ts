import { writable } from 'svelte/store';
import { haptics } from '$lib/utils/haptics';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
	id: string;
	type: ToastType;
	message: string;
	duration?: number; // ms, 0 = no auto-dismiss
	dismissible?: boolean; // default true
}

interface UIState {
	toasts: Toast[];
	loading: {
		isLoading: boolean;
		message: string | null;
		progress: number | null; // 0-100, null = indeterminate
	};
}

function createUIStore() {
	const { subscribe, update } = writable<UIState>({
		toasts: [],
		loading: {
			isLoading: false,
			message: null,
			progress: null
		}
	});

	let toastId = 0;

	return {
		subscribe,

		// Toast management
		addToast(type: ToastType, message: string, duration = 3000, dismissible = true) {
			const id = `toast-${++toastId}`;
			const toast: Toast = { id, type, message, duration, dismissible };

			update((state) => ({
				...state,
				toasts: [...state.toasts, toast]
			}));

			// Trigger haptic feedback based on toast type
			if (type === 'success') haptics.success();
			else if (type === 'error') haptics.error();
			else if (type === 'warning') haptics.warning();
			// info doesn't vibrate (too noisy)

			if (duration > 0) {
				setTimeout(() => {
					this.removeToast(id);
				}, duration);
			}

			return id;
		},

		removeToast(id: string) {
			update((state) => ({
				...state,
				toasts: state.toasts.filter((t) => t.id !== id)
			}));
		},

		clearToasts() {
			update((state) => ({ ...state, toasts: [] }));
		},

		// Loading state management (for future use)
		setLoading(message: string, progress: number | null = null) {
			update((state) => ({
				...state,
				loading: { isLoading: true, message, progress }
			}));
		},

		clearLoading() {
			update((state) => ({
				...state,
				loading: { isLoading: false, message: null, progress: null }
			}));
		}
	};
}

export const uiStore = createUIStore();

// Helpers para uso rápido
export const showSuccess = (message: string, duration?: number) =>
	uiStore.addToast('success', message, duration);

export const showError = (message: string, duration = 4000) =>
	uiStore.addToast('error', message, duration);

export const showWarning = (message: string, duration?: number) =>
	uiStore.addToast('warning', message, duration);

export const showInfo = (message: string, duration?: number) =>
	uiStore.addToast('info', message, duration);

// Re-export haptics for convenience
export { haptics, hapticPatterns } from '$lib/utils/haptics';

// Legacy compatibility (mantiene compatibilidad con código existente)
export const toasts = {
	subscribe: (callback: (toasts: Toast[]) => void) => {
		return uiStore.subscribe((state) => callback(state.toasts));
	},
	add: (type: ToastType, message: string, duration = 3000) =>
		uiStore.addToast(type, message, duration),
	remove: (id: string) => uiStore.removeToast(id),
	success: (message: string) => showSuccess(message),
	error: (message: string) => showError(message),
	warning: (message: string) => showWarning(message),
	info: (message: string) => showInfo(message)
};
