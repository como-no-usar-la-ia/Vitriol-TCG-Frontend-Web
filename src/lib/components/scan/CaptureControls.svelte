<script lang="ts">
	import { Camera, Image, X, Zap, ZapOff } from 'lucide-svelte';

	interface Props {
		/** Capture button click handler */
		onCapture: () => void;
		/** Cancel/close button click handler */
		onCancel: () => void;
		/** Pick from gallery click handler */
		onPickFromGallery?: () => void;
		/** Disable capture button */
		disabled?: boolean;
		/** Show capture button vs processing state */
		capturing?: boolean;
	}

	let { onCapture, onCancel, onPickFromGallery, disabled = false, capturing = false }: Props = $props();

	// Flash state (for future implementation)
	let flashEnabled = $state(false);

	function toggleFlash() {
		flashEnabled = !flashEnabled;
		// TODO: Implement flash control via Capacitor Camera
	}
</script>

<div class="absolute bottom-0 left-0 right-0 z-20 p-4" style="padding-bottom: calc(1rem + env(safe-area-inset-bottom, 0px));">
	<!-- Flash toggle -->
	<button
		type="button"
		onclick={toggleFlash}
		disabled={disabled}
		class="absolute bottom-28 left-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-800/80 text-white backdrop-blur disabled:opacity-50"
		aria-label={flashEnabled ? 'Apagar flash' : 'Encender flash'}
	>
		{#if flashEnabled}
			<Zap size={24} class="text-yellow-400" />
		{:else}
			<ZapOff size={24} />
		{/if}
	</button>

	<!-- Gallery button -->
	{#if onPickFromGallery}
		<button
			type="button"
			onclick={onPickFromGallery}
			disabled={disabled}
			class="absolute bottom-28 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-800/80 text-white backdrop-blur disabled:opacity-50"
			aria-label="Seleccionar de galería"
		>
			<Image size={24} />
		</button>
	{/if}

	<!-- Main controls row -->
	<div class="flex items-center justify-center gap-8">
		<!-- Cancel button -->
		<button
			type="button"
			onclick={onCancel}
			disabled={disabled}
			class="flex h-12 w-12 items-center justify-center rounded-full bg-surface-800/80 text-white backdrop-blur disabled:opacity-50"
			aria-label="Cancelar"
		>
			<X size={24} />
		</button>

		<!-- Capture button -->
		<button
			type="button"
			onclick={onCapture}
			disabled={disabled || capturing}
			class="relative flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-white/20 backdrop-blur transition-transform active:scale-95 disabled:opacity-50"
			aria-label="Capturar foto"
		>
			{#if capturing}
				<!-- Processing indicator -->
				<div class="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
			{:else}
				<!-- Inner circle -->
				<div class="h-14 w-14 rounded-full bg-white"></div>
			{/if}
		</button>

		<!-- Spacer to balance layout -->
		<div class="h-12 w-12"></div>
	</div>
</div>
