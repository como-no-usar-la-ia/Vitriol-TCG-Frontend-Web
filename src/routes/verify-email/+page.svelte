<script lang="ts">
	import { page } from '$app/stores';
	import { api } from '$lib/api/client';
	import type { ApiError } from '$lib/api/types';

	type VerifyState = 'verifying' | 'success' | 'error' | 'no-token';

	let status: VerifyState = $state('verifying');
	let errorMsg = $state('');

	$effect(() => {
		const token = $page.url.searchParams.get('token');
		if (!token) {
			status = 'no-token';
			return;
		}
		status = 'verifying';
		api.post('/auth/verify-email', { token })
			.then(() => {
				status = 'success';
			})
			.catch((err: unknown) => {
				const apiErr = err as ApiError;
				if (apiErr.code === '__REDACTADO_AUTHORIZATION_DE_MICROSERVICES_BFF__') {
					errorMsg = 'El link es inválido o ya expiró.';
				} else {
					errorMsg = 'Error al verificar el email. Intentá de nuevo.';
				}
				status = 'error';
			});
	});
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-surface-950 p-6">
	<div class="w-full max-w-sm text-center">
		<h1 class="mb-2 text-3xl font-bold text-white">Vitriol TCG</h1>
		<p class="mb-8 text-sm text-surface-400">Verificación de cuenta</p>

		{#if status === 'verifying'}
			<div class="flex flex-col items-center gap-4">
				<div class="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
				<p class="text-surface-300">Verificando tu cuenta...</p>
			</div>

		{:else if status === 'success'}
			<div class="rounded-lg border border-green-600/50 bg-green-900/20 px-6 py-8">
				<p class="text-2xl font-bold text-green-400">¡Cuenta verificada!</p>
				<p class="mt-3 text-sm text-surface-300">
					Tu email fue confirmado exitosamente. Ya podés usar Vitriol TCG.
				</p>
				<a
					href="/login"
					class="mt-6 inline-block rounded-lg bg-primary-500 px-8 py-3 font-semibold text-white hover:bg-primary-600"
				>
					Iniciar sesión
				</a>
			</div>

		{:else if status === 'error'}
			<div class="rounded-lg border border-red-600/50 bg-red-900/20 px-6 py-8">
				<p class="text-lg font-semibold text-red-400">No se pudo verificar</p>
				<p class="mt-2 text-sm text-surface-300">{errorMsg}</p>
				<div class="mt-6 flex flex-col gap-2">
					<a href="/login" class="text-sm text-primary-400 hover:text-primary-300">
						Ir al login
					</a>
				</div>
			</div>

		{:else}
			<div class="rounded-lg border border-red-600/50 bg-red-900/20 px-6 py-8">
				<p class="text-sm text-red-400">
					Link inválido. Usá el link completo del email de verificación.
				</p>
				<a href="/login" class="mt-4 inline-block text-sm text-primary-400 hover:text-primary-300">
					Ir al login
				</a>
			</div>
		{/if}
	</div>
</div>
