<script lang="ts">
	interface Props {
		message?: string;
		progress?: number | null; // 0-100, null = indeterminate spinner
		size?: 'sm' | 'md' | 'lg';
	}

	let { message = 'Cargando...', progress = null, size = 'md' }: Props = $props();

	const sizeClasses = {
		sm: 'w-8 h-8',
		md: 'w-12 h-12',
		lg: 'w-16 h-16'
	};

	const textSizeClasses = {
		sm: 'text-xs',
		md: 'text-sm',
		lg: 'text-base'
	};
</script>

<div class="flex flex-col items-center justify-center py-8 gap-4">
	{#if progress !== null && progress !== undefined}
		<!-- Progress Bar Mode -->
		<div class="w-full max-w-xs">
			<div class="bg-gray-200 rounded-full h-2 overflow-hidden">
				<div
					class="bg-blue-500 h-full transition-all duration-300 ease-out"
					style="width: {Math.min(100, Math.max(0, progress))}%"
				></div>
			</div>
			<div class="flex justify-between mt-1 text-xs text-gray-500">
				<span>{Math.round(progress)}%</span>
				<span>100%</span>
			</div>
		</div>
	{:else}
		<!-- Spinner Mode -->
		<div class="relative {sizeClasses[size]}">
			<div class="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
			<div
				class="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"
			></div>
		</div>
	{/if}

	{#if message}
		<p class="font-medium text-gray-700 {textSizeClasses[size]} text-center">{message}</p>
	{/if}
</div>
