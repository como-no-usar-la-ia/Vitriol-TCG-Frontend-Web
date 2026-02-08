<script lang="ts">
	import { currentUser } from '$lib/stores/auth';
	import { House } from 'lucide-svelte';
</script>

<div class="flex flex-col items-center justify-center gap-4 p-6 text-center" style="min-height: calc(100vh - 7.5rem);">
	<House size={48} class="text-surface-500" />
	<h2 class="text-xl font-semibold text-white">
		Hola{$currentUser?.full_name ? `, ${$currentUser.full_name}` : ''}
	</h2>
	<p class="text-surface-400">Dashboard en construccion</p>
</div>
