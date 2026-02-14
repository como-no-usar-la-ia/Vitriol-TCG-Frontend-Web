<script lang="ts">
	/**
	 * ScanOverlay - Visual guide for framing cards.
	 *
	 * Displays a transparent frame overlay to help users position cards correctly.
	 * Standard MTG card aspect ratio is 2.5" x 3.5" (5:7 ratio).
	 */

	interface Props {
		/** Show scanning animation */
		scanning?: boolean;
	}

	let { scanning = false }: Props = $props();
</script>

<div class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
	<!-- Darkened area outside frame -->
	<div class="absolute inset-0 bg-black/60"></div>

	<!-- Clear frame area (5:7 aspect ratio for MTG cards) -->
	<div
		class="relative mx-4 aspect-[5/7] w-full max-w-sm"
	>
		<!-- Cut out the center -->
		<div class="absolute inset-0 bg-transparent" style="box-shadow: 0 0 0 9999px rgba(0,0,0,0.6);"></div>

		<!-- Corner brackets -->
		<div class="absolute left-0 top-0 h-8 w-8 border-l-4 border-t-4 border-primary-500"></div>
		<div class="absolute right-0 top-0 h-8 w-8 border-r-4 border-t-4 border-primary-500"></div>
		<div class="absolute bottom-0 left-0 h-8 w-8 border-b-4 border-l-4 border-primary-500"></div>
		<div class="absolute bottom-0 right-0 h-8 w-8 border-b-4 border-r-4 border-primary-500"></div>

		<!-- Scanning animation -->
		{#if scanning}
			<div class="absolute inset-0 overflow-hidden">
				<div class="scan-line h-1 w-full bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
			</div>
		{/if}
	</div>

	<!-- Instructions -->
	<div class="absolute bottom-32 left-0 right-0 text-center">
		<p class="text-sm text-white/80">
			{#if scanning}
				Procesando...
			{:else}
				Encuadra la carta dentro del marco
			{/if}
		</p>
	</div>
</div>

<style>
	@keyframes scan {
		0% {
			top: 0;
		}
		100% {
			top: 100%;
		}
	}

	.scan-line {
		position: absolute;
		animation: scan 2s ease-in-out infinite;
	}
</style>
