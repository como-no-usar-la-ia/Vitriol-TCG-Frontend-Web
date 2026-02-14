<script lang="ts">
	import { onMount } from 'svelte';
	import { authStore, currentUser } from '$lib/stores/auth';
	import { getAccessToken, getRefreshToken } from '$lib/api/client';

	let accessToken = $state<string | null>(null);
	let __REDACTADO_REFRESH_TOKEN__ = $state<string | null>(null);
	let user = $state<any>(null);
	let testResult = $state<string>('');
	let loading = $state(false);

	onMount(() => {
		accessToken = getAccessToken();
		__REDACTADO_REFRESH_TOKEN__ = getRefreshToken();
		user = $currentUser;
	});

	async function testAuthMe() {
		loading = true;
		testResult = 'Testing...';
		try {
			const res = await fetch('https://demo.example.invalid/api/v1/auth/me', {
				method: 'GET',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${accessToken}`,
					'ngrok-skip-browser-warning': 'true'
				}
			});
			const data = await res.json();
			testResult = `Status: ${res.status}\n${JSON.stringify(data, null, 2)}`;
		} catch (e) {
			testResult = `Error: ${e instanceof Error ? e.message : String(e)}`;
		}
		loading = false;
	}
</script>

<div class="p-4">
	<h1 class="text-xl font-bold mb-4">Auth Debug</h1>

	<div class="mb-4 p-3 bg-surface-800 rounded">
		<h2 class="font-semibold mb-2">Access Token:</h2>
		<p class="text-xs break-all">{accessToken ? `${accessToken.substring(0, 50)}...` : 'NULL'}</p>
	</div>

	<div class="mb-4 p-3 bg-surface-800 rounded">
		<h2 class="font-semibold mb-2">Refresh Token:</h2>
		<p class="text-xs break-all">{__REDACTADO_REFRESH_TOKEN__ ? `${__REDACTADO_REFRESH_TOKEN__.substring(0, 50)}...` : 'NULL'}</p>
	</div>

	<div class="mb-4 p-3 bg-surface-800 rounded">
		<h2 class="font-semibold mb-2">User from store:</h2>
		<pre class="text-xs">{JSON.stringify(user, null, 2)}</pre>
	</div>

	<button
		onclick={testAuthMe}
		disabled={loading || !accessToken}
		class="bg-primary-500 px-4 py-2 rounded disabled:opacity-50"
	>
		{loading ? 'Testing...' : 'Test GET /auth/me'}
	</button>

	{#if testResult}
		<div class="mt-4 p-3 bg-surface-900 rounded">
			<pre class="text-xs whitespace-pre-wrap">{testResult}</pre>
		</div>
	{/if}
</div>
