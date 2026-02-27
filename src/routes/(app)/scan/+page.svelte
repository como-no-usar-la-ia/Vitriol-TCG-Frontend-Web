<script lang="ts">
	import { onMount } from 'svelte';
	import { Camera as CameraIcon, History, PackageOpen, AlertCircle, Wifi, WifiOff, Image } from 'lucide-svelte';
	import ScannerView from '$lib/components/scan/ScannerView.svelte';
	import ScanResultModal from '$lib/components/scan/ScanResultModal.svelte';
	import type { Location, Deck, Game } from '$lib/api/types';
	import type { SetInfo } from '$lib/api/ocr';
	import { api } from '$lib/api/client';
	import { extractText, checkOCRHealth } from '$lib/api/ocr';
	import { fetchGames } from '$lib/api/search';
	import { haptics } from '$lib/utils/haptics';
	import { showSuccess, showError, showWarning } from '$lib/stores/ui';
	import { camera, isCameraAvailable, isWebPlatform } from '$lib/utils/camera';
	import { cropToCardRegion } from '$lib/utils/image-crop';

	// Scan state
	let showScanner = $state(false);
	let isCapturing = $state(false); // Previene doble-click
	let capturedImageData = $state<string | null>(null);

	// OCR state
	let ocrText = $state('');
	let ocrSetInfo = $state<SetInfo | null>(null);
	let ocrCanonicalName = $state<string | null>(null);
	let ocrDetectedLanguage = $state<string | null>(null);
	let processingImage = $state(false);
	let processingStatus = $state('');

	// Modal state
	let showModal = $state(false);

	// Session stats
	let sessionScanned = $state(0);
	let sessionAdded = $state(0);

	// Data
	let locations = $state<Location[]>([]);
	let decks = $state<Deck[]>([]);
	let games = $state<Game[]>([]);
	let selectedGame = $state<Game | null>(null);
	let loadingData = $state(true);

	// Backend OCR status
	let backendAvailable = $state(false);
	let checkingBackend = $state(true);

	// Initialize
	onMount(async () => {
		await Promise.all([
			loadLocations(),
			loadDecks(),
			checkBackendOCR(),
			loadGames(),
		]);
		loadingData = false;
	});

	async function loadLocations() {
		try {
			// Backend returns array directly, not wrapped in { items: [] }
			const data = await api.get<Location[]>('/library/locations');
			locations = data || [];
		} catch (error) {
			console.error('[Scan] Error loading locations:', error);
		}
	}

	async function loadDecks() {
		try {
			// Backend returns DeckListResponse with { items: [], total: number }
			const response = await api.get<{ items: Deck[] }>('/decks');
			decks = response.items || [];
		} catch (error) {
			console.error('[Scan] Error loading decks:', error);
		}
	}

	async function checkBackendOCR() {
		checkingBackend = true;
		try {
			backendAvailable = await checkOCRHealth();
			console.log('[Scan] Backend OCR available:', backendAvailable);
		} catch (error) {
			console.error('[Scan] Error checking backend OCR:', error);
			backendAvailable = false;
		} finally {
			checkingBackend = false;
		}
	}

	async function loadGames() {
		try {
			const data = await fetchGames();
			games = (data.items || []).filter(g => g.is_active);
			// Pre-select MTG if available, otherwise first active game
			selectedGame = games.find(g => g.code === 'mtg') ?? games[0] ?? null;
			console.log('[Scan] Games loaded:', games.map(g => g.code), 'selected:', selectedGame?.code);
		} catch (error) {
			console.error('[Scan] Error loading games:', error);
		}
	}

	async function handleCapture(dataUrl: string) {
		// Prevenir doble-click
		if (isCapturing || processingImage) {
			console.log('[Scan] Already processing, ignoring capture');
			return;
		}

		isCapturing = true;
		processingImage = true;
		processingStatus = 'Recortando imagen...';

		// Crop to card-shaped region in center of image
		try {
			dataUrl = await cropToCardRegion(dataUrl);
			console.log('[Scan] Image cropped to card region');
		} catch (e) {
			console.warn('[Scan] Crop failed, using original image:', e);
		}

		capturedImageData = dataUrl;
		processingStatus = 'Analizando imagen...';
		sessionScanned++;

		await haptics.medium();

		try {
			// Try backend OCR first
			if (backendAvailable) {
				processingStatus = 'Enviando al servidor...';

				// Use 'auto' mode for multi-region OCR (name + set info)
				const result = await extractText(dataUrl, 'auto', selectedGame?.code);

				ocrText = result.text;
				ocrSetInfo = result.set_info || null;
				ocrCanonicalName = result.canonical_name || null;
				ocrDetectedLanguage = result.detected_language || null;
				console.log('[Scan] Backend OCR result:', result.text, 'confidence:', result.confidence, 'set_info:', result.set_info, 'canonical_name:', result.canonical_name, 'lang:', result.detected_language);

				await haptics.success();
			} else {
				// Backend not available - show warning and allow manual entry
				console.log('[Scan] Backend OCR not available, showing manual entry');
				showWarning('OCR no disponible. Ingresa el nombre manualmente.');
					ocrText = '';
				ocrSetInfo = null;
				ocrSetInfo = null;
			}

			// Dismiss scanner (stops camera, removes transparency CSS)
			showScanner = false;
			showModal = true;
		} catch (error: any) {
			console.error('[Scan] OCR error:', error);

			const errorMessage = error?.message || 'Error al procesar la imagen';

			if (error?.status === 0 || errorMessage.includes('fetch') || errorMessage.includes('network')) {
				showWarning('Sin conexión. Ingresa el nombre manualmente.');
			} else {
				showError(errorMessage);
			}

			// Still show modal with empty search (manual entry)
			ocrText = '';
			ocrSetInfo = null;
			showScanner = false;
			showModal = true;
		} finally {
			isCapturing = false;
			processingImage = false;
			processingStatus = '';
		}
	}

	function handleCancel() {
		showScanner = false;
		capturedImageData = null;
		ocrText = '';
		ocrSetInfo = null;
		ocrCanonicalName = null;
		ocrDetectedLanguage = null;
		isCapturing = false;
		processingImage = false;
	}

	function handleItemAdded() {
		sessionAdded++;
		showModal = false;
		capturedImageData = null;
		ocrText = '';
		ocrSetInfo = null;
		ocrCanonicalName = null;
		ocrDetectedLanguage = null;
		showSuccess('Carta agregada a la colección');
		haptics.success();
	}

	function handleScanAnother() {
		showModal = false;
		capturedImageData = null;
		ocrText = '';
		ocrSetInfo = null;
		ocrCanonicalName = null;
		ocrDetectedLanguage = null;
		isCapturing = false;
		// Re-open scanner (camera restarts)
		showScanner = true;
	}

	async function startScanner() {
		if (isCapturing) return;

		await haptics.light();
		// Show inline scanner view (works on both native and web)
		showScanner = true;
	}

	async function pickFromGallery() {
		if (isCapturing) return;

		await haptics.light();
		try {
			const result = await camera.pickFromGallery();
			if (result?.dataUrl) {
				handleCapture(result.dataUrl);
			}
		} catch (error: any) {
			console.error('[Scan] Gallery pick error:', error);
			if (error?.message !== 'User cancelled photos app') {
				showError('Error al seleccionar imagen');
			}
		}
	}
</script>

<svelte:head>
	<title>Escanear Carta - MTCG</title>
</svelte:head>

{#if showScanner}
	<!-- Full-screen scanner (transparent bg for native camera behind WebView) -->
	<div class="fixed inset-0 z-50">
		<ScannerView
			onCapture={handleCapture}
			onCancel={handleCancel}
			capturing={isCapturing || processingImage}
		/>
	</div>

	<!-- Processing overlay -->
	{#if processingImage}
		<div class="fixed inset-0 z-60 flex items-center justify-center bg-black/80">
			<div class="text-center px-8">
				<div class="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
				<p class="text-lg font-medium text-white">{processingStatus || 'Procesando...'}</p>
			</div>
		</div>
	{/if}
{:else}
	<!-- Main scan page -->
	<div class="flex flex-col min-h-[calc(100vh-8rem)]">
		<!-- Header -->
		<header class="p-4">
			<h1 class="text-2xl font-bold text-white">Escanear Carta</h1>
			<p class="text-surface-400">Apunta la cámara a una carta para agregarla a tu colección</p>
		</header>

		<!-- Backend status warning -->
		{#if !checkingBackend && !backendAvailable}
			<div class="mx-4 mb-4 flex items-center gap-3 rounded-lg border border-yellow-600/50 bg-yellow-900/20 p-4 text-yellow-400">
				<WifiOff size={20} />
				<div>
					<p class="font-medium">OCR sin conexión</p>
					<p class="text-sm">Ingresa el nombre de la carta manualmente</p>
				</div>
			</div>
		{:else if !checkingBackend && backendAvailable}
			<div class="mx-4 mb-4 flex items-center gap-2 rounded-lg border border-green-600/30 bg-green-900/10 p-3 text-green-400">
				<Wifi size={16} />
				<span class="text-sm">Servicio OCR conectado</span>
			</div>
		{/if}

		<!-- Session stats (if any scans) -->
		{#if sessionScanned > 0}
			<div class="mx-4 mb-4 rounded-lg bg-surface-800 p-4">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-surface-400">Sesión actual</p>
						<p class="text-lg font-semibold text-white">
							{sessionAdded} de {sessionScanned} agregadas
						</p>
					</div>
					<History size={24} class="text-primary-500" />
				</div>
			</div>
		{/if}

		<!-- Game selector -->
		{#if games.length > 1}
			<div class="mx-4 mb-4">
				<p class="mb-2 text-sm font-medium text-surface-400">Juego</p>
				<div class="flex gap-2 flex-wrap">
					{#each games as game}
						<button
							onclick={() => selectedGame = game}
							class="rounded-full px-4 py-2 text-sm font-medium transition-colors
								{selectedGame?.id === game.id
									? 'bg-primary-500 text-white'
									: 'bg-surface-700 text-surface-300 hover:bg-surface-600'}"
						>
							{game.name}
						</button>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Scan buttons -->
		<div class="flex-1 flex flex-col items-center justify-center p-6 gap-4">
			<button
				onclick={startScanner}
				disabled={loadingData || isCapturing || processingImage}
				class="flex flex-col items-center justify-center gap-4 rounded-2xl bg-primary-500 px-16 py-10 text-white shadow-lg transition-transform active:scale-95 disabled:opacity-50"
			>
				{#if isCapturing || processingImage}
					<div class="h-16 w-16 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
					<span class="text-xl font-bold">Procesando...</span>
				{:else}
					<CameraIcon size={64} />
					<span class="text-xl font-bold">Escanear Carta</span>
				{/if}
			</button>

			<!-- Gallery button (always available) -->
			<button
				onclick={pickFromGallery}
				disabled={loadingData || isCapturing || processingImage}
				class="flex items-center justify-center gap-3 rounded-xl border border-surface-600 bg-surface-800 px-8 py-4 text-white transition-transform active:scale-95 disabled:opacity-50"
			>
				<Image size={24} />
				<span class="font-medium">Seleccionar de galería</span>
			</button>
		</div>

		<!-- Info cards -->
		<div class="p-4 space-y-3">
			<div class="flex items-start gap-3 rounded-lg bg-surface-800/50 p-4">
				<PackageOpen size={24} class="flex-shrink-0 text-primary-500" />
				<div>
					<p class="font-medium text-white">Catálogo disponible</p>
					<p class="text-sm text-surface-400">112,000+ cartas MTG + 921 Lairen TCG</p>
				</div>
			</div>

			<!-- OCR backend status -->
			<div class="rounded-lg bg-surface-800/50 p-3">
				<div class="flex items-center justify-between">
					<span class="text-sm text-surface-400">Motor OCR (Backend)</span>
					{#if checkingBackend}
						<span class="text-sm text-surface-500">Verificando...</span>
					{:else if backendAvailable}
						<span class="text-sm text-green-400">✓ Conectado</span>
					{:else}
						<span class="text-sm text-yellow-400">⚠ No disponible</span>
					{/if}
				</div>
			</div>
		</div>
	</div>
{/if}

<!-- Result modal -->
<ScanResultModal
	bind:open={showModal}
	{ocrText}
	setInfo={ocrSetInfo}
	canonicalName={ocrCanonicalName}
	detectedLanguage={ocrDetectedLanguage}
	imageDataUrl={capturedImageData}
	{locations}
	{decks}
	onItemAdded={handleItemAdded}
	onClose={() => { showModal = false; isCapturing = false; }}
	onScanAnother={handleScanAnother}
/>
