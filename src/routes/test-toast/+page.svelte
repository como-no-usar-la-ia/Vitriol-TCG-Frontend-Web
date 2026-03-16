<script lang="ts">
	import { showSuccess, showError, showWarning, showInfo, uiStore } from '$lib/stores/ui';

	let customMessage = 'Mensaje personalizado';
	let customDuration = 3000;

	function testSuccess() {
		showSuccess('¡Operación exitosa!');
	}

	function testError() {
		showError('Error: Algo salió mal');
	}

	function testWarning() {
		showWarning('Advertencia: Verifica esta información');
	}

	function testInfo() {
		showInfo('Información: Este es un mensaje informativo');
	}

	function testCustom() {
		uiStore.addToast('success', customMessage, customDuration);
	}

	function testNonDismissible() {
		uiStore.addToast('warning', 'Este toast no se puede cerrar manualmente', 5000, false);
	}

	function testPersistent() {
		uiStore.addToast('info', 'Este toast no se cierra automáticamente (duration=0)', 0, true);
	}

	function testMultiple() {
		showSuccess('Toast 1');
		setTimeout(() => showInfo('Toast 2'), 200);
		setTimeout(() => showWarning('Toast 3'), 400);
		setTimeout(() => showError('Toast 4'), 600);
	}

	function clearAll() {
		uiStore.clearToasts();
	}
</script>

<svelte:head>
	<title>Toast Testing - Vitriol TCG</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 p-6">
	<div class="max-w-2xl mx-auto">
		<h1 class="text-3xl font-bold text-gray-900 mb-2">Toast Notification Testing</h1>
		<p class="text-gray-600 mb-8">Prueba todos los tipos de toasts y sus variantes</p>

		<!-- Basic Types -->
		<div class="bg-white rounded-lg shadow p-6 mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Tipos Básicos</h2>
			<div class="grid grid-cols-2 gap-3">
				<button
					onclick={testSuccess}
					class="bg-green-500 hover:bg-green-600 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					✓ Success
				</button>
				<button
					onclick={testError}
					class="bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					✗ Error
				</button>
				<button
					onclick={testWarning}
					class="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-medium py-3 px-4 rounded-lg transition"
				>
					⚠ Warning
				</button>
				<button
					onclick={testInfo}
					class="bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					ℹ Info
				</button>
			</div>
		</div>

		<!-- Advanced Options -->
		<div class="bg-white rounded-lg shadow p-6 mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Opciones Avanzadas</h2>
			<div class="grid grid-cols-1 gap-3">
				<button
					onclick={testNonDismissible}
					class="bg-purple-500 hover:bg-purple-600 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					No Dismissible (sin botón X)
				</button>
				<button
					onclick={testPersistent}
					class="bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					Persistente (no se cierra automáticamente)
				</button>
				<button
					onclick={testMultiple}
					class="bg-pink-500 hover:bg-pink-600 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					Múltiples Toasts (4 en secuencia)
				</button>
			</div>
		</div>

		<!-- Custom Toast -->
		<div class="bg-white rounded-lg shadow p-6 mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Toast Personalizado</h2>
			<div class="space-y-4">
				<div>
					<label for="message" class="block text-sm font-medium text-gray-700 mb-1">
						Mensaje
					</label>
					<input
						id="message"
						type="text"
						bind:value={customMessage}
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					/>
				</div>
				<div>
					<label for="duration" class="block text-sm font-medium text-gray-700 mb-1">
						Duración (ms) - 0 = persistente
					</label>
					<input
						id="duration"
						type="number"
						bind:value={customDuration}
						min="0"
						step="500"
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					/>
				</div>
				<button
					onclick={testCustom}
					class="w-full bg-teal-500 hover:bg-teal-600 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					Mostrar Toast Personalizado
				</button>
			</div>
		</div>

		<!-- Clear All -->
		<div class="bg-white rounded-lg shadow p-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Limpiar Toasts</h2>
			<button
				onclick={clearAll}
				class="w-full bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg transition"
			>
				Limpiar Todos los Toasts
			</button>
		</div>

		<!-- Current State -->
		<div class="bg-white rounded-lg shadow p-6 mt-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Estado Actual</h2>
			<div class="bg-gray-50 rounded-lg p-4">
				<p class="text-sm text-gray-600 mb-2">
					Toasts activos: <span class="font-semibold">{$uiStore.toasts.length}</span>
				</p>
				{#if $uiStore.toasts.length > 0}
					<div class="space-y-2 mt-3">
						{#each $uiStore.toasts as toast}
							<div class="text-xs bg-white p-2 rounded border border-gray-200">
								<span class="font-semibold">{toast.type}:</span>
								{toast.message}
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>

		<!-- Back to Home -->
		<div class="mt-6 text-center">
			<a href="/" class="text-blue-600 hover:text-blue-700 font-medium underline">
				← Volver al inicio
			</a>
		</div>
	</div>
</div>
