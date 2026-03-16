<script lang="ts">
	import { api, getErrorType, getErrorMessage } from '$lib/api/client';
	import ErrorMessage from '$lib/components/ui/ErrorMessage.svelte';
	import { showError, showWarning, showSuccess } from '$lib/stores/ui';

	let error: unknown = null;
	let isLoading = false;

	async function testNetworkError() {
		isLoading = true;
		error = null;
		try {
			// Llamar a un puerto inexistente
			await fetch('http://localhost:9999/api/v1/health');
		} catch (err) {
			error = err;
			showError('Error de red simulado');
		} finally {
			isLoading = false;
		}
	}

	async function testNotFoundError() {
		isLoading = true;
		error = null;
		try {
			// Intentar obtener un item que no existe
			await api.get('/library/items/00000000-0000-0000-0000-000000000000');
		} catch (err) {
			error = err;
			showWarning('Item no encontrado (404)');
		} finally {
			isLoading = false;
		}
	}

	async function testValidationError() {
		isLoading = true;
		error = null;
		try {
			// Enviar datos inválidos
			await api.post('/library/items', {
				catalog_card_id: '', // vacío → inválido
				quantity: -5, // negativo → inválido
				condition: 'invalid_condition' // no existe → inválido
			});
		} catch (err) {
			error = err;
			showError('Error de validación (400)');
		} finally {
			isLoading = false;
		}
	}

	async function testServerError() {
		error = null;
		showWarning(
			'Para simular error 500: bajar el servicio library con "docker compose stop library"'
		);
	}

	function clearError() {
		error = null;
	}
</script>

<svelte:head>
	<title>Simulate Errors - Vitriol TCG</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 p-6">
	<div class="max-w-3xl mx-auto">
		<h1 class="text-3xl font-bold text-gray-900 mb-2">Simulador de Errores Reales</h1>
		<p class="text-gray-600 mb-8">Genera errores reales contra el API</p>

		<!-- Action Buttons -->
		<div class="bg-white rounded-lg shadow p-6 mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Simular Errores</h2>
			<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
				<button
					onclick={testNetworkError}
					disabled={isLoading}
					class="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					🌐 Network Error (puerto 9999)
				</button>

				<button
					onclick={testNotFoundError}
					disabled={isLoading}
					class="bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-gray-900 font-medium py-3 px-4 rounded-lg transition"
				>
					🔍 404 Not Found
				</button>

				<button
					onclick={testValidationError}
					disabled={isLoading}
					class="bg-amber-500 hover:bg-amber-600 disabled:bg-gray-400 text-gray-900 font-medium py-3 px-4 rounded-lg transition"
				>
					⚠️ 400 Validation Error
				</button>

				<button
					onclick={testServerError}
					class="bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					💥 500 Server Error (ver instrucciones)
				</button>
			</div>

			{#if isLoading}
				<div class="mt-4 text-center text-gray-600">Generando error...</div>
			{/if}
		</div>

		<!-- Error Display -->
		{#if error}
			<div class="mb-6">
				<div class="flex justify-between items-center mb-3">
					<h2 class="text-xl font-semibold text-gray-900">Error Capturado</h2>
					<button
						onclick={clearError}
						class="text-sm text-blue-600 hover:text-blue-700 underline"
					>
						Limpiar
					</button>
				</div>
				<ErrorMessage
					type={getErrorType(error)}
					message={getErrorMessage(error)}
					retry={() => {
						showSuccess('Botón reintentar presionado');
					}}
				/>

				<!-- Error Details -->
				<div class="mt-4 bg-gray-900 text-gray-100 p-4 rounded-lg">
					<h3 class="text-sm font-semibold mb-2">Detalles Técnicos:</h3>
					<pre class="text-xs overflow-auto">{JSON.stringify(error, null, 2)}</pre>
				</div>
			</div>
		{/if}

		<!-- Instructions -->
		<div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg mb-6">
			<h3 class="text-sm font-semibold text-blue-900 mb-2">💡 Instrucciones</h3>
			<ul class="text-sm text-blue-800 space-y-1">
				<li>
					<strong>Network Error:</strong> Llama a puerto inexistente (localhost:9999)
				</li>
				<li><strong>404 Not Found:</strong> Busca un item con UUID inexistente</li>
				<li><strong>400 Validation:</strong> Envía datos inválidos al API</li>
				<li>
					<strong>500 Server Error:</strong> Ejecuta
					<code class="bg-blue-100 px-1 rounded">docker compose stop library</code>
					y luego intenta ver la colección
				</li>
			</ul>
		</div>

		<!-- Manual Testing -->
		<div class="bg-white rounded-lg shadow p-6 mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Testing Manual con Docker</h2>
			<div class="space-y-3 text-sm">
				<div class="bg-gray-50 p-3 rounded border-l-4 border-orange-500">
					<strong>Simular caída del BFF:</strong>
					<pre class="mt-2 bg-gray-900 text-green-400 p-2 rounded overflow-auto">cd infra
docker compose -f docker-compose.yml -f docker-compose.services.yml stop bff

# Luego cualquier acción → Network Error</pre>
					<p class="mt-2 text-gray-600">
						Para restaurar: <code class="bg-gray-200 px-1 rounded">docker compose ... start bff</code
						>
					</p>
				</div>

				<div class="bg-gray-50 p-3 rounded border-l-4 border-red-500">
					<strong>Simular error del servicio Library:</strong>
					<pre class="mt-2 bg-gray-900 text-green-400 p-2 rounded overflow-auto">docker compose -f docker-compose.yml -f docker-compose.services.yml stop library

# Ver colección → Error 502/503</pre>
					<p class="mt-2 text-gray-600">
						Para restaurar: <code class="bg-gray-200 px-1 rounded"
							>docker compose ... start library</code
						>
					</p>
				</div>

				<div class="bg-gray-50 p-3 rounded border-l-4 border-purple-500">
					<strong>Ver logs en tiempo real:</strong>
					<pre
						class="mt-2 bg-gray-900 text-green-400 p-2 rounded overflow-auto">docker compose -f docker-compose.yml -f docker-compose.services.yml logs -f bff</pre>
				</div>
			</div>
		</div>

		<!-- Back Links -->
		<div class="mt-6 flex gap-4 justify-center">
			<a href="/test-errors" class="text-blue-600 hover:text-blue-700 font-medium underline">
				← Error Display Testing
			</a>
			<a href="/test-toast" class="text-blue-600 hover:text-blue-700 font-medium underline">
				Toast Testing
			</a>
			<a href="/" class="text-blue-600 hover:text-blue-700 font-medium underline">
				Inicio
			</a>
		</div>
	</div>
</div>
