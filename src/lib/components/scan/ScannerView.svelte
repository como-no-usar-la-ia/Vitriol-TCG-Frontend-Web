<script lang="ts">
	import { onMount } from 'svelte';
	import { CameraOff, RefreshCw, Image } from 'lucide-svelte';
	import ScanOverlay from './ScanOverlay.svelte';
	import CaptureControls from './CaptureControls.svelte';
	import { isCameraAvailable, isWebPlatform } from '$lib/utils/camera';
	import { camera } from '$lib/utils/camera';
	import { haptics } from '$lib/utils/haptics';

	interface Props {
		/** Photo captured callback */
		onCapture: (dataUrl: string) => void;
		/** Cancel/close callback */
		onCancel: () => void;
		/** Capturing state (disables controls) */
		capturing?: boolean;
	}

	let { onCapture, onCancel, capturing = false }: Props = $props();

	// State
	let loading = $state(true);
	let showPermissionScreen = $state(false);
	let permissionDenied = $state(false);
	let errorMessage = $state<string | null>(null);
	let cameraStarted = $state(false);
	let nativeCameraActive = $state(false);

	// For web fallback
	let videoElement: HTMLVideoElement | undefined = $state();
	let stream: MediaStream | null = null;

	// Dynamic import for CameraPreview (only on native)
	let CameraPreview: any = null;

	// Style element for global transparency
	let transparencyStyle: HTMLStyleElement | null = null;

	onMount(() => {
		initializeCamera();

		return () => {
			cleanup();
		};
	});

	async function cleanup() {
		removeTransparencyCSS();
		nativeCameraActive = false;
		// Stop native camera preview
		if (cameraStarted && CameraPreview) {
			try {
				await CameraPreview.stop();
			} catch (e) {
				console.warn('[ScannerView] Error stopping camera preview:', e);
			}
			cameraStarted = false;
		}
		// Stop web camera stream
		if (stream) {
			stream.getTracks().forEach(track => track.stop());
		}
	}

	/**
	 * Inject a global CSS rule that forces ALL elements to transparent background,
	 * except those marked with [data-scan-keep] which retain their styling.
	 * This is necessary because @capgo/camera-preview with toBack:true renders
	 * the camera as a native Android view BEHIND the entire WebView.
	 */
	function injectTransparencyCSS() {
		if (transparencyStyle) return;

		transparencyStyle = document.createElement('style');
		transparencyStyle.id = 'scanner-transparency';
		transparencyStyle.textContent = `
			/* Force ALL elements transparent so native camera shows through WebView.
			   Exclude elements inside [data-scan-keep] which need their styling. */
			html.scanner-active *:not([data-scan-keep]):not([data-scan-keep] *) {
				background-color: transparent !important;
				background-image: none !important;
			}
		`;
		document.head.appendChild(transparencyStyle);
		document.documentElement.classList.add('scanner-active');
	}

	function removeTransparencyCSS() {
		document.documentElement.classList.remove('scanner-active');
		if (transparencyStyle) {
			transparencyStyle.remove();
			transparencyStyle = null;
		}
	}

	async function initializeCamera() {
		loading = true;
		errorMessage = null;
		showPermissionScreen = false;
		permissionDenied = false;

		try {
			if (isCameraAvailable()) {
				// Native platform - use @capgo/camera-preview for inline camera
				try {
					const mod = await import('@capgo/camera-preview');
					CameraPreview = mod.CameraPreview;

					await CameraPreview.start({
						position: 'rear',
						parent: 'camera-preview-container',
						toBack: true,
						storeToFile: false,
						enableZoom: true,
						disableAudio: true,
						lockAndroidOrientation: true,
					});
					cameraStarted = true;
					nativeCameraActive = true;
					showPermissionScreen = false;

					// Make entire WebView transparent so native camera shows through
					injectTransparencyCSS();
				} catch (nativeError: any) {
					console.error('[ScannerView] Native camera error:', nativeError);
					if (nativeError?.message?.includes('permission') || nativeError?.message?.includes('denied')) {
						permissionDenied = true;
						showPermissionScreen = true;
					} else {
						errorMessage = 'Error al iniciar la cámara';
						showPermissionScreen = true;
					}
				}
			} else if (isWebPlatform()) {
				// Web platform - use WebRTC
				try {
					stream = await navigator.mediaDevices.getUserMedia({
						video: { facingMode: 'environment' }
					});
					if (videoElement) {
						videoElement.srcObject = stream;
					}
					showPermissionScreen = false;
				} catch (webError) {
					console.warn('[ScannerView] Web camera not available:', webError);
					showPermissionScreen = true;
					permissionDenied = true;
				}
			}
		} catch (error) {
			console.error('[ScannerView] Error initializing camera:', error);
			errorMessage = 'Error al inicializar la cámara';
			showPermissionScreen = true;
		} finally {
			loading = false;
		}
	}

	async function handleCapture() {
		if (capturing) return;

		await haptics.medium();

		try {
			if (isCameraAvailable() && CameraPreview && cameraStarted) {
				// Capture from inline camera preview
				const result = await CameraPreview.capture({
					quality: 90,
					width: 1920,
					height: 1440,
				});
				if (result.value) {
					const dataUrl = `data:image/jpeg;base64,${result.value}`;
					onCapture(dataUrl);
				}
			} else if (isWebPlatform() && videoElement && stream) {
				// Web fallback - capture from video
				const canvas = document.createElement('canvas');
				canvas.width = videoElement.videoWidth;
				canvas.height = videoElement.videoHeight;
				const ctx = canvas.getContext('2d');
				if (ctx) {
					ctx.drawImage(videoElement, 0, 0);
					const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
					onCapture(dataUrl);
				}
			} else if (isCameraAvailable()) {
				// Fallback: use system camera if preview didn't start
				const result = await camera.capturePhoto();
				if (result?.dataUrl) {
					onCapture(result.dataUrl);
				}
			}
		} catch (error: any) {
			console.error('[ScannerView] Capture error:', error);

			if (error?.message === 'PERMISSION_DENIED') {
				permissionDenied = true;
				showPermissionScreen = true;
				await haptics.error();
			}
		}
	}

	async function handlePickFromGallery() {
		if (capturing) return;

		try {
			const result = await camera.pickFromGallery();
			if (result?.dataUrl) {
				onCapture(result.dataUrl);
			}
		} catch (error) {
			console.error('[ScannerView] Gallery pick error:', error);
		}
	}

	async function requestPermission() {
		const granted = await camera.requestPermissions();
		if (granted) {
			permissionDenied = false;
			showPermissionScreen = false;
			await initializeCamera();
		}
	}
</script>

<div class="relative h-full w-full" class:bg-black={!nativeCameraActive}>
	{#if loading}
		<!-- Loading state -->
		<div class="flex h-full w-full items-center justify-center">
			<div class="text-center">
				<RefreshCw size={48} class="mx-auto mb-4 animate-spin text-primary-500" />
				<p class="text-white">Iniciando cámara...</p>
			</div>
		</div>
	{:else if showPermissionScreen}
		<!-- Camera not available / permission denied -->
		<div class="flex h-full w-full items-center justify-center bg-surface-900 p-6">
			<div class="text-center">
				<CameraOff size={64} class="mx-auto mb-4 text-surface-500" />
				<h2 class="mb-2 text-xl font-bold text-white">Cámara no disponible</h2>
				{#if permissionDenied}
					<p class="mb-4 text-surface-400">
						El permiso de cámara fue denegado. Por favor, habilítalo en la configuración de tu dispositivo.
					</p>
					<button
						onclick={requestPermission}
						class="rounded-lg bg-primary-500 px-6 py-3 font-semibold text-white hover:bg-primary-600"
					>
						Solicitar permiso
					</button>
				{:else}
					<p class="text-surface-400">
						{errorMessage || 'No se pudo acceder a la cámara del dispositivo.'}
					</p>
				{/if}

				<!-- Gallery fallback -->
				<button
					onclick={handlePickFromGallery}
					class="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-surface-600 bg-surface-800 px-6 py-3 font-semibold text-white hover:bg-surface-700"
				>
					<Image size={20} />
					Seleccionar de galería
				</button>

				<button
					onclick={onCancel}
					class="mt-4 block w-full text-surface-400 hover:text-white"
				>
					Volver
				</button>
			</div>
		</div>
	{:else}
		<!-- Camera view -->
		{#if isWebPlatform()}
			<!-- Web: video element -->
			<video
				bind:this={videoElement}
				autoplay
				playsinline
				muted
				class="h-full w-full object-cover"
			></video>
		{:else}
			<!-- Native: CameraPreview renders behind the WebView -->
			<div id="camera-preview-container" class="h-full w-full"></div>
		{/if}

		<!-- Overlay: box-shadow + borders aren't affected by background transparency -->
		<ScanOverlay scanning={capturing} />

		<!-- Controls need data-scan-keep to preserve button backgrounds -->
		<div data-scan-keep>
			<CaptureControls
				onCapture={handleCapture}
				{onCancel}
				onPickFromGallery={isCameraAvailable() ? handlePickFromGallery : undefined}
				{capturing}
			/>
		</div>
	{/if}
</div>
