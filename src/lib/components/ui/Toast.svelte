<script lang="ts">
	import { toasts } from '$lib/stores/ui';
	import { X } from 'lucide-svelte';

	const typeClasses: Record<string, string> = {
		success: 'bg-green-600 text-white',
		error: 'bg-red-600 text-white',
		warning: 'bg-yellow-500 text-black',
		info: 'bg-blue-600 text-white'
	};
</script>

<div class="fixed top-0 left-0 right-0 z-50 flex flex-col items-center gap-2 p-4 pointer-events-none" style="padding-top: env(safe-area-inset-top, 16px);">
	{#each $toasts as toast (toast.id)}
		<div class="pointer-events-auto flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg text-sm max-w-sm w-full {typeClasses[toast.type]}">
			<span class="flex-1">{toast.message}</span>
			<button
				onclick={() => toasts.remove(toast.id)}
				class="shrink-0 opacity-80 hover:opacity-100"
				aria-label="Cerrar"
			>
				<X size={16} />
			</button>
		</div>
	{/each}
</div>
