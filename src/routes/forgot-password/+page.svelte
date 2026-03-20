<script lang="ts">
	import { api } from '$lib/api/client';
	import type { ApiError } from '$lib/api/types';

	let email = $state('');
	let loading = $state(false);
	let sent = $state(false);
	let errorMsg = $state('');

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (loading) return;
		loading = true;
		errorMsg = '';
		try {
			await api.post('/auth/forgot-password', { email });
			sent = true;
		} catch (err) {
			const apiErr = err as ApiError;
			errorMsg = apiErr.error || 'Error al enviar el email. Intentá de nuevo.';
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-surface-950 p-6">
	<div class="w-full max-w-sm">
		<h1 class="mb-2 text-center text-3xl font-bold text-white">Vitriol TCG</h1>
		<p class="mb-8 text-center text-sm text-surface-400">Recuperar contraseña</p>

		{#if sent}
			<div class="rounded-lg border border-green-600/50 bg-green-900/20 px-6 py-8 text-center">
				<p class="text-lg font-semibold text-green-400">¡Email enviado!</p>
				<p class="mt-2 text-sm text-surface-300">
					Si el email existe en Vitriol TCG, recibirás un link para restablecer tu contraseña.
					Revisá tu bandeja de entrada (y la carpeta de spam).
				</p>
			</div>
			<p class="mt-6 text-center text-sm text-surface-400">
				<a href="/login" class="text-primary-400 hover:text-primary-300">Volver al login</a>
			</p>
		{:else}
			<form onsubmit={handleSubmit} class="flex flex-col gap-4">
				<p class="text-sm text-surface-300">
					Ingresá tu email y te enviaremos un link para restablecer tu contraseña.
				</p>

				<div>
					<label for="email" class="mb-1 block text-sm text-surface-300">Email</label>
					<input
						id="email"
						type="email"
						bind:value={email}
						required
						autocomplete="email"
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
						placeholder="tu@email.com"
					/>
				</div>

				{#if errorMsg}
					<div class="rounded-lg border border-red-600/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">
						{errorMsg}
					</div>
				{/if}

				<button
					type="submit"
					disabled={loading || email.length === 0}
					class="mt-2 rounded-lg bg-primary-500 py-3 font-semibold text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
				>
					{loading ? 'Enviando...' : 'Enviar link de recuperación'}
				</button>
			</form>

			<p class="mt-6 text-center text-sm text-surface-400">
				<a href="/login" class="text-primary-400 hover:text-primary-300">Volver al login</a>
			</p>
		{/if}
	</div>
</div>
