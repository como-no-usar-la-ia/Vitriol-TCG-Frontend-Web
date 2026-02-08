import { writable } from 'svelte/store';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
	id: number;
	type: ToastType;
	message: string;
	duration: number;
}

let nextId = 0;

const store = writable<Toast[]>([]);

export const toasts = {
	subscribe: store.subscribe,

	add(type: ToastType, message: string, duration = 3000): void {
		const id = nextId++;
		store.update((list) => [...list, { id, type, message, duration }]);
		setTimeout(() => {
			store.update((list) => list.filter((t) => t.id !== id));
		}, duration);
	},

	remove(id: number): void {
		store.update((list) => list.filter((t) => t.id !== id));
	},

	success(message: string) {
		this.add('success', message);
	},
	error(message: string) {
		this.add('error', message, 5000);
	},
	warning(message: string) {
		this.add('warning', message);
	},
	info(message: string) {
		this.add('info', message);
	}
};
