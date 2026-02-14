<script lang="ts">
	import { onMount } from 'svelte';
	import { Camera as CameraIcon, CameraOff, RefreshCw, Image } from 'lucide-svelte';
	import ScanOverlay from './ScanOverlay.svelte';
	import CaptureControls from './CaptureControls.svelte';
	import { camera, isCameraAvailable, isWebPlatform } from '$lib/utils/camera';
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

	// For web fallback
	let videoElement: HTMLVideoElement | undefined = $state();
	let stream: MediaStream | null = null;

	onMount(() => {
		initializeCamera();

		return () => {
			// Cleanup: stop web camera stream if active
			if (stream) {
				stream.getTracks().forEach(track => track.stop());
			}
		};
	});

	async function initializeCamera() {
		loading = true;
		errorMessage = null;
		showPermissionScreen = false;
		permissionDenied = false;

		try {
			if (isCameraAvailable()) {
				// Native platform - Capacitor will handle permission request automatically
				// Just show the camera view, permission will be requested on first capture
				showPermissionScreen = false;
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
			if (isCameraAvailable()) {
				// Native capture - Capacitor will request permissions if needed
				const result = await camera.capturePhoto();
				if (result?.dataUrl) {
					onCapture(result.dataUrl);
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
			}
		} catch (error: any) {
			console.error('[ScannerView] Capture error:', error);

			// Handle permission denied specifically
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
		}
	}
</script>

<div class="relative h-full w-full bg-black">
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

				<!-- Gallery fallback - always show on permission screen -->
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
			<!-- Native: show placeholder with instructions -->
			<div class="flex h-full w-full items-center justify-center bg-gradient-to-b from-surface-800 to-surface-900">
				<div class="text-center text-surface-400 px-8">
					<CameraIcon size={64} class="mx-auto mb-4 opacity-50" />
					<p class="text-lg font-medium mb-2">Toca el botón para tomar una foto</p>
					<p class="text-sm opacity-70">Se solicitará permiso de cámara si es necesario</p>
				</div>
			</div>
		{/if}

		<!-- Overlay -->
		<ScanOverlay scanning={capturing} />

		<!-- Controls -->
		<CaptureControls
			onCapture={handleCapture}
			{onCancel}
			onPickFromGallery={isCameraAvailable() ? handlePickFromGallery : undefined}
			{capturing}
		/>
	{/if}
</div>
