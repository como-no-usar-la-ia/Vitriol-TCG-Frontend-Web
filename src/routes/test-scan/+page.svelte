<script lang="ts">
	import { onMount } from 'svelte';
	import { Camera, Image, Loader2, Check, AlertCircle } from 'lucide-svelte';
	import { camera, isCameraAvailable, isWebPlatform } from '$lib/utils/camera';
	import { extractText, checkOCRHealth, type OCRResponse } from '$lib/api/ocr';
	import { haptics } from '$lib/utils/haptics';

	// Camera state
	let cameraAvailable = $state(false);
	let permissionStatus = $state<string>('unknown');

	// OCR state (backend)
	let ocrBackendAvailable = $state(false);
	let ocrChecking = $state(false);

	// Test state
	let capturedImage = $state<string | null>(null);
	let extractedText = $state('');
	let ocrConfidence = $state(0);
	let processingTime = $state(0);
	let candidates = $state<Array<{ text: string; confidence: number }>>([]);
	let isProcessing = $state(false);
	let error = $state<string | null>(null);

	onMount(async () => {
		await checkCamera();
		await checkOCRBackend();
	});

	async function checkCamera() {
		try {
			if (isCameraAvailable()) {
				const status = await camera.checkPermissions();
				permissionStatus = status.reason || 'unknown';
				cameraAvailable = status.granted;
			} else if (isWebPlatform()) {
				// Try to get web camera
				try {
					const stream = await navigator.mediaDevices.getUserMedia({ video: true });
					stream.getTracks().forEach(t => t.stop());
					cameraAvailable = true;
					permissionStatus = 'granted (web)';
				} catch {
					cameraAvailable = false;
					permissionStatus = 'denied (web)';
				}
			}
		} catch (e) {
			error = 'Error checking camera';
		}
	}

	async function checkOCRBackend() {
		ocrChecking = true;
		try {
			ocrBackendAvailable = await checkOCRHealth();
		} catch {
			ocrBackendAvailable = false;
		} finally {
			ocrChecking = false;
		}
	}

	async function testCapture() {
		error = null;
		isProcessing = true;
		await haptics.light();

		try {
			if (isCameraAvailable()) {
				const result = await camera.capturePhoto();
				if (result) {
					capturedImage = result.dataUrl;
				}
			} else if (isWebPlatform()) {
				// Web fallback - create file input
				const input = document.createElement('input');
				input.type = 'file';
				input.accept = 'image/*';
				input.onchange = async (e) => {
					const file = (e.target as HTMLInputElement).files?.[0];
					if (file) {
						const reader = new FileReader();
						reader.onload = () => {
							capturedImage = reader.result as string;
						};
						reader.readAsDataURL(file);
					}
				};
				input.click();
			}
		} catch (e: any) {
			error = e.message;
		} finally {
			isProcessing = false;
		}
	}

	async function testGallery() {
		error = null;
		try {
			const result = await camera.pickFromGallery();
			if (result) {
				capturedImage = result.dataUrl;
			}
		} catch (e: any) {
			error = e.message;
		}
	}

	async function runOCR() {
		if (!capturedImage) return;

		error = null;
		isProcessing = true;
		await haptics.medium();

		try {
			const startTime = Date.now();
			const result: OCRResponse = await extractText(capturedImage, 'top');

			extractedText = result.text;
			ocrConfidence = result.confidence * 100; // Convert to percentage
			processingTime = result.processing_time_ms;
			candidates = result.candidates || [];

			await haptics.success();
		} catch (e: any) {
			error = e.message || 'Error al procesar la imagen';
			await haptics.error();
		} finally {
			isProcessing = false;
		}
	}

	function clearResults() {
		capturedImage = null;
		extractedText = '';
		ocrConfidence = 0;
		processingTime = 0;
		candidates = [];
		error = null;
	}
</script>

<svelte:head>
	<title>Test Scan - Vitriol TCG</title>
</svelte:head>

<div class="p-4 space-y-6">
	<header>
		<h1 class="text-2xl font-bold text-white">Test: Cámara y OCR</h1>
		<p class="text-surface-400">Prueba de funcionalidad de escaneo</p>
	</header>

	<!-- Status cards -->
	<div class="grid gap-4">
		<!-- Camera status -->
		<div class="rounded-lg bg-surface-800 p-4">
			<div class="flex items-center justify-between">
				<span class="font-medium text-white">Cámara</span>
				<div class="flex items-center gap-2">
					{#if cameraAvailable}
						<Check size={20} class="text-green-500" />
						<span class="text-green-400">Disponible</span>
					{:else}
						<AlertCircle size={20} class="text-red-500" />
						<span class="text-red-400">No disponible</span>
					{/if}
				</div>
			</div>
			<p class="mt-2 text-sm text-surface-400">Estado: {permissionStatus}</p>
		</div>

		<!-- OCR Backend status -->
		<div class="rounded-lg bg-surface-800 p-4">
			<div class="flex items-center justify-between">
				<span class="font-medium text-white">OCR Backend (RapidOCR)</span>
				<div class="flex items-center gap-2">
					{#if ocrChecking}
						<Loader2 size={20} class="animate-spin text-surface-400" />
						<span class="text-surface-400">Verificando...</span>
					{:else if ocrBackendAvailable}
						<Check size={20} class="text-green-500" />
						<span class="text-green-400">Online</span>
					{:else}
						<AlertCircle size={20} class="text-red-500" />
						<span class="text-red-400">Offline</span>
					{/if}
				</div>
			</div>
			{#if !ocrBackendAvailable && !ocrChecking}
				<button
					onclick={checkOCRBackend}
					class="mt-3 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white"
				>
					Reintentar conexión
				</button>
			{/if}
		</div>
	</div>

	<!-- Action buttons -->
	<div class="flex gap-3">
		<button
			onclick={testCapture}
			disabled={isProcessing || !cameraAvailable}
			class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 py-3 font-medium text-white disabled:opacity-50"
		>
			{#if isProcessing}
				<Loader2 size={20} class="animate-spin" />
			{:else}
				<Camera size={20} />
			{/if}
			Capturar
		</button>

		<button
			onclick={testGallery}
			disabled={isProcessing}
			class="flex flex-1 items-center justify-center gap-2 rounded-lg border border-surface-600 bg-surface-800 py-3 font-medium text-white disabled:opacity-50"
		>
			<Image size={20} />
			Galería
		</button>
	</div>

	<!-- Error -->
	{#if error}
		<div class="rounded-lg border border-red-600/50 bg-red-900/20 p-4">
			<div class="flex items-center gap-2 text-red-400">
				<AlertCircle size={20} />
				<span>{error}</span>
			</div>
		</div>
	{/if}

	<!-- Captured image -->
	{#if capturedImage}
		<div class="rounded-lg bg-surface-800 p-4">
			<h3 class="mb-3 font-medium text-white">Imagen capturada</h3>
			<img
				src={capturedImage}
				alt="Captured"
				class="w-full max-h-64 object-contain rounded-lg"
			/>

			<div class="mt-4 flex gap-3">
				<button
					onclick={runOCR}
					disabled={isProcessing || !ocrBackendAvailable}
					class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 py-2 font-medium text-white disabled:opacity-50"
				>
					{#if isProcessing}
						<Loader2 size={18} class="animate-spin" />
						Procesando...
					{:else}
						Ejecutar OCR
					{/if}
				</button>
				<button
					onclick={clearResults}
					class="rounded-lg border border-surface-600 px-4 py-2 text-surface-300"
				>
					Limpiar
				</button>
			</div>
		</div>
	{/if}

	<!-- OCR results -->
	{#if extractedText || candidates.length > 0}
		<div class="rounded-lg bg-surface-800 p-4">
			<h3 class="mb-3 font-medium text-white">Resultado OCR</h3>

			<div class="space-y-3">
				<div class="rounded bg-surface-900 p-3">
					<p class="text-sm text-surface-400 mb-1">Texto extraído:</p>
					<p class="text-white font-mono text-lg">{extractedText || '(vacío)'}</p>
				</div>

				<div class="grid grid-cols-2 gap-3 text-sm">
					<div class="rounded bg-surface-900 p-3">
						<p class="text-surface-400">Confianza</p>
						<p class="text-xl font-bold text-white">{ocrConfidence.toFixed(1)}%</p>
					</div>
					<div class="rounded bg-surface-900 p-3">
						<p class="text-surface-400">Tiempo</p>
						<p class="text-xl font-bold text-white">{processingTime.toFixed(0)}ms</p>
					</div>
				</div>

				{#if candidates.length > 1}
					<div class="rounded bg-surface-900 p-3">
						<p class="text-sm text-surface-400 mb-2">Otros candidatos:</p>
						<div class="space-y-1">
							{#each candidates.slice(1, 5) as candidate}
								<div class="flex justify-between text-sm">
									<span class="text-surface-300">{candidate.text}</span>
									<span class="text-surface-500">{(candidate.confidence * 100).toFixed(0)}%</span>
								</div>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Platform info -->
	<div class="rounded-lg bg-surface-800/50 p-4 text-sm text-surface-400">
		<p><strong>Plataforma:</strong> {isWebPlatform() ? 'Web' : 'Nativo'}</p>
		<p><strong>Camera API:</strong> {isCameraAvailable() ? 'Capacitor' : 'WebRTC fallback'}</p>
		<p><strong>OCR:</strong> Backend RapidOCR (puerto 8005)</p>
	</div>
</div>
