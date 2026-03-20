<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { api } from '$lib/api/client';
	import { toasts } from '$lib/stores/ui';
	import { Eye, EyeOff, Check, X } from 'lucide-svelte';
	import type { ApiError } from '$lib/api/types';

	let token = $derived($page.url.searchParams.get('token') ?? '');

	let newPassword = $state('');
	let confirmPassword = $state('');
	let showPassword = $state(false);
	let loading = $state(false);
	let errorMsg = $state('');

	let reqLength = $derived(newPassword.length >= 8);
	let reqUpper  = $derived(/[A-Z]/.test(newPassword));
	let reqLower  = $derived(/[a-z]/.test(newPassword));
	let reqDigit  = $derived(/\d/.test(newPassword));
	let passwordValid = $derived(reqLength && reqUpper && reqLower && reqDigit);

	let confirmError = $derived.by(() => {
		if (!confirmPassword) return '';
		if (confirmPassword !== newPassword) return 'Las contraseñas no coinciden';
		return '';
	});

	let canSubmit = $derived(
		token.length > 0 &&
		passwordValid &&
		confirmPassword === newPassword &&
		!loading
	);

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!canSubmit) return;
		loading = true;
		errorMsg = '';
		try {
			await api.post('/auth/reset-password', { token, new_password: newPassword });
			toasts.success('Contraseña restablecida. Ya podés iniciar sesión.');
			goto('/login');
		} catch (err) {
			const apiErr = err as ApiError;
			if (apiErr.code === '__REDACTADO_AUTHORIZATION_DE_MICROSERVICES_BFF__') {
				errorMsg = 'El link es inválido o ya expiró. Solicitá uno nuevo.';
			} else if (apiErr.error?.toLowerCase().includes('password')) {
				errorMsg = apiErr.error;
			} else {
				errorMsg = 'Error al restablecer la contraseña. Intentá de nuevo.';
			}
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-surface-950 p-6">
	<div class="w-full max-w-sm">
		<h1 class="mb-2 text-center text-3xl font-bold text-white">Vitriol TCG</h1>
		<p class="mb-8 text-center text-sm text-surface-400">Restablecer contraseña</p>

		{#if !token}
			<div class="rounded-lg border border-red-600/50 bg-red-900/20 px-6 py-8 text-center">
				<p class="text-sm text-red-400">
					Link inválido. Asegurate de usar el link completo del email.
				</p>
			</div>
			<p class="mt-6 text-center text-sm text-surface-400">
				<a href="/forgot-password" class="text-primary-400 hover:text-primary-300">
					Solicitar nuevo link
				</a>
			</p>
		{:else}
			<form onsubmit={handleSubmit} class="flex flex-col gap-4">
				<div>
					<label for="newPassword" class="mb-1 block text-sm text-surface-300">Nueva contraseña</label>
					<div class="relative">
						<input
							id="newPassword"
							type={showPassword ? 'text' : 'password'}
							bind:value={newPassword}
							required
							autocomplete="new-password"
							class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 pr-12 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
							placeholder="Crea una contraseña segura"
						/>
						<button
							type="button"
							onclick={() => (showPassword = !showPassword)}
							class="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200"
							aria-label={showPassword ? 'Ocultar' : 'Mostrar'}
						>
							{#if showPassword}<EyeOff size={20} />{:else}<Eye size={20} />{/if}
						</button>
					</div>

					{#if newPassword.length > 0}
						<ul class="mt-2 space-y-1 rounded-lg bg-surface-800/60 px-3 py-2 text-xs">
							<li class="flex items-center gap-2 {reqLength ? 'text-green-400' : 'text-surface-400'}">
								{#if reqLength}<Check size={12} />{:else}<X size={12} />{/if}
								Al menos 8 caracteres
							</li>
							<li class="flex items-center gap-2 {reqUpper ? 'text-green-400' : 'text-surface-400'}">
								{#if reqUpper}<Check size={12} />{:else}<X size={12} />{/if}
								Al menos una mayúscula (A-Z)
							</li>
							<li class="flex items-center gap-2 {reqLower ? 'text-green-400' : 'text-surface-400'}">
								{#if reqLower}<Check size={12} />{:else}<X size={12} />{/if}
								Al menos una minúscula (a-z)
							</li>
							<li class="flex items-center gap-2 {reqDigit ? 'text-green-400' : 'text-surface-400'}">
								{#if reqDigit}<Check size={12} />{:else}<X size={12} />{/if}
								Al menos un número (0-9)
							</li>
						</ul>
					{/if}
				</div>

				<div>
					<label for="confirmPassword" class="mb-1 block text-sm text-surface-300">Confirmar contraseña</label>
					<input
						id="confirmPassword"
						type={showPassword ? 'text' : 'password'}
						bind:value={confirmPassword}
						required
						autocomplete="new-password"
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
						placeholder="Repite la contraseña"
					/>
					{#if confirmError}
						<p class="mt-1 text-xs text-red-400">{confirmError}</p>
					{/if}
				</div>

				{#if errorMsg}
					<div class="rounded-lg border border-red-600/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">
						{errorMsg}
						{#if errorMsg.includes('expiró')}
							<a href="/forgot-password" class="ml-1 underline hover:text-red-300">Solicitar nuevo link</a>
						{/if}
					</div>
				{/if}

				<button
					type="submit"
					disabled={!canSubmit}
					class="mt-2 rounded-lg bg-primary-500 py-3 font-semibold text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
				>
					{loading ? 'Restableciendo...' : 'Restablecer contraseña'}
				</button>
			</form>
		{/if}
	</div>
</div>
