<script lang="ts">
	import ErrorMessage from '$lib/components/ui/ErrorMessage.svelte';
	import type { ErrorType } from '$lib/api/client';
	import { showInfo } from '$lib/stores/ui';

	let retryCount = 0;

	function handleRetry() {
		retryCount++;
		showInfo(`Reintento #${retryCount}`);
	}
</script>

<svelte:head>
	<title>Error Message Testing - Vitriol TCG</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 p-6">
	<div class="max-w-3xl mx-auto">
		<h1 class="text-3xl font-bold text-gray-900 mb-2">Error Message Testing</h1>
		<p class="text-gray-600 mb-8">Prueba todos los tipos de mensajes de error</p>

		<!-- Network Error -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">Network Error</h2>
			<ErrorMessage type="network" message="Sin conexión a internet" retry={handleRetry} />
		</div>

		<!-- Server Error -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">Server Error</h2>
			<ErrorMessage
				type="server"
				message="El servidor no responde"
				details="Error 503: Service Unavailable"
				retry={handleRetry}
			/>
		</div>

		<!-- Not Found Error -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">Not Found Error</h2>
			<ErrorMessage
				type="not-found"
				message="Carta no encontrada en el catálogo"
				suggestion="Verifica el nombre de la carta o busca manualmente"
			/>
		</div>

		<!-- Unauthorized Error -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">Unauthorized Error</h2>
			<ErrorMessage
				type="unauthorized"
				message="Sesión expirada"
				suggestion="Por favor inicia sesión nuevamente para continuar"
			/>
		</div>

		<!-- Validation Error -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">Validation Error</h2>
			<ErrorMessage
				type="validation"
				message="Datos inválidos"
				suggestion="El campo 'cantidad' debe ser un número positivo"
			/>
		</div>

		<!-- Generic Error -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">Generic Error</h2>
			<ErrorMessage message="Ocurrió un error inesperado" retry={handleRetry} />
		</div>

		<!-- OCR Error (ejemplo para escaneo futuro) -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">OCR Error (Futuro Escaneo)</h2>
			<ErrorMessage
				type="validation"
				message="No se pudo leer el nombre de la carta"
				suggestion="Intenta capturar la imagen con mejor iluminación y enfoque. Asegúrate de que el nombre sea legible."
				retry={handleRetry}
			/>
		</div>

		<!-- Custom Error -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">Custom Error con Detalles</h2>
			<ErrorMessage
				type="server"
				message="Error al procesar la imagen"
				suggestion="El servidor de OCR está temporalmente fuera de servicio"
				details="OCR Service: Connection timeout after 30s"
			/>
		</div>

		<!-- Error sin botón de retry -->
		<div class="mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-3">Error sin Retry</h2>
			<ErrorMessage
				type="not-found"
				message="Esta carta ya no existe en tu colección"
				suggestion="Es posible que haya sido eliminada desde otro dispositivo"
			/>
		</div>

		<!-- Retry Counter -->
		{#if retryCount > 0}
			<div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg mb-6">
				<p class="text-sm text-blue-800">
					Se ha presionado el botón "Reintentar" <strong>{retryCount}</strong>
					{retryCount === 1 ? 'vez' : 'veces'}
				</p>
			</div>
		{/if}

		<!-- Back to Testing Pages -->
		<div class="mt-8 flex gap-4 justify-center">
			<a href="/test-toast" class="text-blue-600 hover:text-blue-700 font-medium underline">
				← Toast Testing
			</a>
			<a href="/" class="text-blue-600 hover:text-blue-700 font-medium underline">
				Volver al inicio
			</a>
		</div>
	</div>
</div>
