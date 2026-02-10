<script lang="ts">
	import { AlertTriangle, WifiOff, ServerCrash, Camera, XCircle, AlertCircle } from 'lucide-svelte';
	import type { ComponentType } from 'svelte';
	import type { ErrorType } from '$lib/api/client';

	interface Props {
		type?: ErrorType;
		message: string;
		suggestion?: string | null;
		retry?: (() => void) | null;
		details?: string;
	}

	let { type = 'generic', message, suggestion = null, retry = null, details }: Props = $props();

	// Iconos por tipo de error
	const icons: Record<ErrorType, ComponentType> = {
		network: WifiOff,
		server: ServerCrash,
		'not-found': AlertCircle,
		unauthorized: XCircle,
		validation: AlertTriangle,
		generic: AlertTriangle
	};

	// Sugerencias por defecto según tipo de error
	const defaultSuggestions: Record<ErrorType, string> = {
		network: 'Verifica tu conexión a internet e intenta nuevamente',
		server: 'El servidor no responde. Intenta en unos momentos',
		'not-found': 'El elemento que buscas no existe o fue eliminado',
		unauthorized: 'Tu sesión ha expirado. Inicia sesión nuevamente',
		validation: 'Verifica los datos ingresados e intenta nuevamente',
		generic: 'Ocurrió un error inesperado. Intenta nuevamente'
	};

	// Colores por tipo de error
	const colorClasses: Record<ErrorType, { border: string; bg: string; text: string }> = {
		network: { border: 'border-orange-500', bg: 'bg-orange-50', text: 'text-orange-800' },
		server: { border: 'border-red-500', bg: 'bg-red-50', text: 'text-red-800' },
		'not-found': { border: 'border-yellow-500', bg: 'bg-yellow-50', text: 'text-yellow-800' },
		unauthorized: { border: 'border-red-500', bg: 'bg-red-50', text: 'text-red-800' },
		validation: { border: 'border-yellow-500', bg: 'bg-yellow-50', text: 'text-yellow-800' },
		generic: { border: 'border-gray-500', bg: 'bg-gray-50', text: 'text-gray-800' }
	};

	const colors = colorClasses[type];
	const Icon = icons[type];
	const suggestionText = suggestion || defaultSuggestions[type];
</script>

<div class="rounded-lg border-l-4 p-4 {colors.border} {colors.bg}">
	<div class="flex items-start gap-3">
		<Icon class="w-5 h-5 flex-shrink-0 mt-0.5 {colors.text}" />
		<div class="flex-1">
			<h3 class="text-sm font-semibold {colors.text}">{message}</h3>
			<p class="text-xs mt-1 opacity-90 {colors.text}">
				{suggestionText}
			</p>
			{#if details}
				<p class="text-xs mt-2 font-mono opacity-75 {colors.text}">
					{details}
				</p>
			{/if}
			{#if retry}
				<button
					onclick={retry}
					class="mt-3 text-xs font-medium underline hover:no-underline {colors.text}"
				>
					Reintentar
				</button>
			{/if}
		</div>
	</div>
</div>
