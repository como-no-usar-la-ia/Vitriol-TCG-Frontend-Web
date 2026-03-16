<script lang="ts">
	import { haptics, hapticPatterns } from '$lib/utils/haptics';
	import { Capacitor } from '@capacitor/core';

	const isNative = Capacitor.isNativePlatform();
	const platform = Capacitor.getPlatform();

	async function testLight() {
		await haptics.light();
	}

	async function testMedium() {
		await haptics.medium();
	}

	async function testHeavy() {
		await haptics.heavy();
	}

	async function testSuccess() {
		await haptics.success();
	}

	async function testWarning() {
		await haptics.warning();
	}

	async function testError() {
		await haptics.error();
	}

	async function testSelection() {
		await haptics.selection();
	}

	async function testPattern(name: string, fn: () => Promise<void>) {
		await fn();
		console.log(`Haptic pattern executed: ${name}`);
	}
</script>

<svelte:head>
	<title>Test Haptics - Vitriol TCG</title>
</svelte:head>

<div class="p-4 max-w-2xl mx-auto">
	<h1 class="text-2xl font-bold mb-2">Haptic Feedback Testing</h1>
	<p class="text-surface-400 mb-6">
		Test haptic vibrations on mobile devices. Haptics only work on native platforms (Android/iOS).
	</p>

	<!-- Platform Status -->
	<div class="bg-surface-800 rounded-lg p-4 mb-6">
		<h2 class="text-lg font-semibold mb-2">Platform Status</h2>
		<div class="grid grid-cols-2 gap-2 text-sm">
			<span class="text-surface-400">Platform:</span>
			<span class="font-mono">{platform}</span>
			<span class="text-surface-400">Native:</span>
			<span class="font-mono {isNative ? 'text-green-400' : 'text-yellow-400'}">
				{isNative ? 'Yes' : 'No (browser)'}
			</span>
		</div>
		{#if !isNative}
			<p class="text-yellow-400 text-sm mt-2">
				Haptics will not vibrate in browser. Test on a physical Android device.
			</p>
		{/if}
	</div>

	<!-- Basic Impacts -->
	<div class="bg-surface-800 rounded-lg p-4 mb-6">
		<h2 class="text-lg font-semibold mb-4">Basic Impacts</h2>
		<div class="grid grid-cols-3 gap-3">
			<button
				onclick={testLight}
				class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition"
			>
				Light
			</button>
			<button
				onclick={testMedium}
				class="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-3 rounded-lg font-medium transition"
			>
				Medium
			</button>
			<button
				onclick={testHeavy}
				class="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg font-medium transition"
			>
				Heavy
			</button>
		</div>
	</div>

	<!-- Notification Patterns -->
	<div class="bg-surface-800 rounded-lg p-4 mb-6">
		<h2 class="text-lg font-semibold mb-4">Notification Patterns</h2>
		<div class="grid grid-cols-3 gap-3">
			<button
				onclick={testSuccess}
				class="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition"
			>
				Success
			</button>
			<button
				onclick={testWarning}
				class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 rounded-lg font-medium transition"
			>
				Warning
			</button>
			<button
				onclick={testError}
				class="bg-red-700 hover:bg-red-800 text-white px-4 py-3 rounded-lg font-medium transition"
			>
				Error
			</button>
		</div>
	</div>

	<!-- Selection -->
	<div class="bg-surface-800 rounded-lg p-4 mb-6">
		<h2 class="text-lg font-semibold mb-4">Selection</h2>
		<button
			onclick={testSelection}
			class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg font-medium transition"
		>
			Selection Changed
		</button>
	</div>

	<!-- App Patterns -->
	<div class="bg-surface-800 rounded-lg p-4 mb-6">
		<h2 class="text-lg font-semibold mb-4">App Action Patterns</h2>
		<div class="grid grid-cols-2 gap-3">
			<button
				onclick={() => testPattern('cardScanned', hapticPatterns.cardScanned)}
				class="bg-surface-700 hover:bg-surface-600 text-white px-4 py-3 rounded-lg font-medium transition text-sm"
			>
				Card Scanned
			</button>
			<button
				onclick={() => testPattern('cardScanFailed', hapticPatterns.cardScanFailed)}
				class="bg-surface-700 hover:bg-surface-600 text-white px-4 py-3 rounded-lg font-medium transition text-sm"
			>
				Scan Failed
			</button>
			<button
				onclick={() => testPattern('itemAdded', hapticPatterns.itemAdded)}
				class="bg-surface-700 hover:bg-surface-600 text-white px-4 py-3 rounded-lg font-medium transition text-sm"
			>
				Item Added
			</button>
			<button
				onclick={() => testPattern('itemRemoved', hapticPatterns.itemRemoved)}
				class="bg-surface-700 hover:bg-surface-600 text-white px-4 py-3 rounded-lg font-medium transition text-sm"
			>
				Item Removed
			</button>
			<button
				onclick={() => testPattern('filterApplied', hapticPatterns.filterApplied)}
				class="bg-surface-700 hover:bg-surface-600 text-white px-4 py-3 rounded-lg font-medium transition text-sm"
			>
				Filter Applied
			</button>
			<button
				onclick={() => testPattern('buttonPress', hapticPatterns.buttonPress)}
				class="bg-surface-700 hover:bg-surface-600 text-white px-4 py-3 rounded-lg font-medium transition text-sm"
			>
				Button Press
			</button>
			<button
				onclick={() => testPattern('swipeAction', hapticPatterns.swipeAction)}
				class="bg-surface-700 hover:bg-surface-600 text-white px-4 py-3 rounded-lg font-medium transition text-sm"
			>
				Swipe Action
			</button>
			<button
				onclick={() => testPattern('validationError', hapticPatterns.validationError)}
				class="bg-surface-700 hover:bg-surface-600 text-white px-4 py-3 rounded-lg font-medium transition text-sm"
			>
				Validation Error
			</button>
		</div>
	</div>

	<!-- Usage Example -->
	<div class="bg-surface-800 rounded-lg p-4">
		<h2 class="text-lg font-semibold mb-4">Usage Example</h2>
		<pre class="bg-surface-900 p-4 rounded text-sm overflow-x-auto"><code class="text-green-400">import {'{'} haptics {'}'} from '$lib/utils/haptics';

// Basic usage
await haptics.success();
await haptics.error();

// In a toast callback
import {'{'} showSuccess, haptics {'}'} from '$lib/stores/ui';

async function handleScan() {'{'}
  await haptics.light();  // Feedback on tap
  // ... scan logic ...
  showSuccess('Card added!');  // Auto-vibrates
{'}'}</code></pre>
	</div>
</div>
