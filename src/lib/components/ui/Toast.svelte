<script lang="ts">
	import { fly, fade } from 'svelte/transition';
	import { uiStore } from '$lib/stores/ui';
	import { X, CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-svelte';
	import type { ComponentType } from 'svelte';

	// Iconos por tipo
	const icons: Record<string, ComponentType> = {
		success: CheckCircle,
		error: XCircle,
		warning: AlertTriangle,
		info: Info
	};

	// Colores por tipo
	const typeClasses: Record<string, string> = {
		success: 'bg-green-500 text-white',
		error: 'bg-red-500 text-white',
		warning: 'bg-yellow-500 text-gray-900',
		info: 'bg-blue-500 text-white'
	};
</script>

<div
	class="fixed top-4 right-4 z-50 flex flex-col items-end gap-2 max-w-sm pointer-events-none"
	style="padding-top: env(safe-area-inset-top, 16px);"
>
	{#each $uiStore.toasts as toast (toast.id)}
		<div
			transition:fly={{ y: -20, duration: 300 }}
			class="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm w-full {typeClasses[
				toast.type
			]}"
		>
			<svelte:component this={icons[toast.type]} class="w-5 h-5 flex-shrink-0" />
			<p class="flex-1 font-medium">{toast.message}</p>
			{#if toast.dismissible !== false}
				<button
					onclick={() => uiStore.removeToast(toast.id)}
					class="flex-shrink-0 hover:bg-white/20 rounded p-1 transition"
					aria-label="Cerrar"
				>
					<X class="w-4 h-4" />
				</button>
			{/if}
		</div>
	{/each}
</div>
