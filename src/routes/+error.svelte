<script lang="ts">
	import { page } from '$app/stores';
</script>

<div class="flex h-screen flex-col items-center justify-center gap-4 bg-surface-950 p-4 text-center">
	<h1 class="text-6xl font-bold text-primary-500">{$page.status}</h1>
	<p class="text-lg text-surface-300">{$page.error?.message || 'Ha ocurrido un error'}</p>
	<a href="/" class="mt-4 rounded-lg bg-primary-500 px-6 py-2 text-white hover:bg-primary-600">
		Volver al inicio
	</a>
</div>
