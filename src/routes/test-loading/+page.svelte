<script lang="ts">
	import LoadingState from '$lib/components/ui/LoadingState.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import { uiStore } from '$lib/stores/ui';
	import { showSuccess, showInfo } from '$lib/stores/ui';

	let currentProgress = $state(0);
	let isSimulating = $state(false);
	let simulationMessage = $state('');

	// Simular escaneo de carta con progreso
	async function simulateScan() {
		isSimulating = true;
		const steps = [
			{ progress: 0, message: 'Iniciando escaneo...', duration: 500 },
			{ progress: 25, message: 'Capturando imagen...', duration: 1000 },
			{ progress: 50, message: 'Procesando OCR...', duration: 1500 },
			{ progress: 75, message: 'Buscando en catálogo...', duration: 1000 },
			{ progress: 90, message: 'Agregando a colección...', duration: 800 },
			{ progress: 100, message: '¡Completado!', duration: 500 }
		];

		for (const step of steps) {
			currentProgress = step.progress;
			simulationMessage = step.message;
			uiStore.setLoading(step.message, step.progress);
			await new Promise((resolve) => setTimeout(resolve, step.duration));
		}

		uiStore.clearLoading();
		showSuccess('¡Escaneo completado con éxito!');
		isSimulating = false;
		currentProgress = 0;
		simulationMessage = '';
	}

	// Simular carga indeterminada
	async function simulateIndeterminate() {
		isSimulating = true;
		uiStore.setLoading('Cargando datos...');
		await new Promise((resolve) => setTimeout(resolve, 3000));
		uiStore.clearLoading();
		showInfo('Carga completada');
		isSimulating = false;
	}
</script>

<svelte:head>
	<title>Loading States Testing - Vitriol TCG</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 p-6">
	<div class="max-w-5xl mx-auto">
		<h1 class="text-3xl font-bold text-gray-900 mb-2">Loading States Testing</h1>
		<p class="text-gray-600 mb-8">Prueba spinners, progress bars y skeletons</p>

		<!-- Simulaciones Interactivas -->
		<div class="bg-white rounded-lg shadow p-6 mb-6">
			<h2 class="text-xl font-semibold text-gray-900 mb-4">Simulaciones Interactivas</h2>
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
				<button
					onclick={simulateScan}
					disabled={isSimulating}
					class="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					📸 Simular Escaneo de Carta (con progreso)
				</button>
				<button
					onclick={simulateIndeterminate}
					disabled={isSimulating}
					class="bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition"
				>
					⏳ Simular Carga Indeterminada
				</button>
			</div>

			{#if isSimulating && currentProgress > 0}
				<LoadingState message={simulationMessage} progress={currentProgress} />
			{:else if isSimulating}
				<LoadingState message="Cargando datos..." />
			{/if}
		</div>

		<!-- LoadingState Examples -->
		<div class="space-y-6">
			<!-- Progress Bar -->
			<div class="bg-white rounded-lg shadow p-6">
				<h2 class="text-xl font-semibold text-gray-900 mb-4">Progress Bar (con progreso)</h2>
				<div class="space-y-6">
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-2">0% - Iniciando</h3>
						<LoadingState message="Iniciando escaneo..." progress={0} />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-2">25% - Capturando</h3>
						<LoadingState message="Capturando imagen..." progress={25} />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-2">50% - Procesando</h3>
						<LoadingState message="Procesando OCR..." progress={50} />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-2">75% - Buscando</h3>
						<LoadingState message="Buscando en catálogo..." progress={75} />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-2">100% - Completado</h3>
						<LoadingState message="¡Completado!" progress={100} />
					</div>
				</div>
			</div>

			<!-- Spinners -->
			<div class="bg-white rounded-lg shadow p-6">
				<h2 class="text-xl font-semibold text-gray-900 mb-4">
					Spinners (progreso indeterminado)
				</h2>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-2">Small</h3>
						<LoadingState message="Cargando..." size="sm" />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-2">Medium</h3>
						<LoadingState message="Cargando..." size="md" />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-2">Large</h3>
						<LoadingState message="Cargando..." size="lg" />
					</div>
				</div>
			</div>

			<!-- Skeletons -->
			<div class="bg-white rounded-lg shadow p-6">
				<h2 class="text-xl font-semibold text-gray-900 mb-4">Skeleton Screens</h2>

				<div class="space-y-8">
					<!-- Card Skeleton -->
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-3">Card Grid (para colección)</h3>
						<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
							<Skeleton type="card" count={3} />
						</div>
					</div>

					<!-- List Skeleton -->
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-3">List Items</h3>
						<div class="space-y-3">
							<Skeleton type="list" count={3} />
						</div>
					</div>

					<!-- Stats Skeleton -->
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-3">Stats Cards</h3>
						<Skeleton type="stats" />
					</div>

					<!-- Image Skeleton -->
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-3">Image</h3>
						<div class="max-w-md">
							<Skeleton type="image" />
						</div>
					</div>

					<!-- Text Skeleton -->
					<div>
						<h3 class="text-sm font-medium text-gray-700 mb-3">Text Lines</h3>
						<div class="max-w-lg">
							<Skeleton type="text" count={5} />
						</div>
					</div>
				</div>
			</div>

			<!-- UI Store State -->
			<div class="bg-white rounded-lg shadow p-6">
				<h2 class="text-xl font-semibold text-gray-900 mb-4">Estado Global de Loading (UI Store)</h2>
				<div class="bg-gray-50 rounded-lg p-4">
					<div class="space-y-2 text-sm">
						<div class="flex gap-2">
							<span class="font-semibold">isLoading:</span>
							<span
								class={$uiStore.loading.isLoading ? 'text-green-600' : 'text-gray-500'}
							>
								{$uiStore.loading.isLoading ? '✓ Cargando' : '✗ No cargando'}
							</span>
						</div>
						<div class="flex gap-2">
							<span class="font-semibold">message:</span>
							<span class="text-gray-700">
								{$uiStore.loading.message || '(ninguno)'}
							</span>
						</div>
						<div class="flex gap-2">
							<span class="font-semibold">progress:</span>
							<span class="text-gray-700">
								{$uiStore.loading.progress !== null
									? `${$uiStore.loading.progress}%`
									: '(indeterminado)'}
							</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Code Examples -->
			<div class="bg-gray-900 text-gray-100 rounded-lg p-6">
				<h2 class="text-xl font-semibold mb-4">Ejemplos de Código</h2>
				<div class="space-y-4 text-sm">
					<div>
						<h3 class="text-blue-400 font-semibold mb-2">Progress Bar:</h3>
						<pre
							class="bg-gray-800 p-3 rounded overflow-auto"><code>{`<LoadingState message="Procesando..." progress={50} />`}</code></pre>
					</div>
					<div>
						<h3 class="text-blue-400 font-semibold mb-2">Spinner:</h3>
						<pre
							class="bg-gray-800 p-3 rounded overflow-auto"><code>{`<LoadingState message="Cargando..." />`}</code></pre>
					</div>
					<div>
						<h3 class="text-blue-400 font-semibold mb-2">Skeleton Cards:</h3>
						<pre
							class="bg-gray-800 p-3 rounded overflow-auto"><code>{`<Skeleton type="card" count={3} />`}</code></pre>
					</div>
					<div>
						<h3 class="text-blue-400 font-semibold mb-2">UI Store (programático):</h3>
						<pre class="bg-gray-800 p-3 rounded overflow-auto"><code
								>{`import { uiStore } from '$lib/stores/ui';

// Iniciar loading
uiStore.setLoading('Procesando...', 50);

// Limpiar loading
uiStore.clearLoading();`}</code></pre>
					</div>
				</div>
			</div>
		</div>

		<!-- Back Links -->
		<div class="mt-8 flex gap-4 justify-center flex-wrap">
			<a
				href="/test-toast"
				class="text-blue-600 hover:text-blue-700 font-medium underline"
			>
				Toast Testing
			</a>
			<a
				href="/test-errors"
				class="text-blue-600 hover:text-blue-700 font-medium underline"
			>
				Error Testing
			</a>
			<a
				href="/test-errors/simulate"
				class="text-blue-600 hover:text-blue-700 font-medium underline"
			>
				Error Simulator
			</a>
			<a href="/" class="text-blue-600 hover:text-blue-700 font-medium underline">
				Inicio
			</a>
		</div>
	</div>
</div>
