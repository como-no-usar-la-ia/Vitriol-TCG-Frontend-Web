/**
 * Haptic feedback wrapper for Capacitor.
 *
 * Provides vibration feedback on mobile devices to enhance UX.
 * Automatically detects if running on native platform and gracefully
 * falls back to no-op on web browser.
 *
 * Usage:
 * ```typescript
 * import { haptics } from '$lib/utils/haptics';
 *
 * // Light tap for successful actions
 * await haptics.light();
 *
 * // Error feedback
 * await haptics.error();
 *
 * // Success pattern (double tap)
 * await haptics.success();
 * ```
 */

import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';

/**
 * Check if haptics are available on this platform.
 * Returns false for web browsers, true for native mobile apps.
 */
function isHapticsAvailable(): boolean {
	return Capacitor.isNativePlatform();
}

/**
 * Haptic feedback utilities.
 * All methods are safe to call on any platform - they will no-op on web.
 */
export const haptics = {
	/**
	 * Light impact - for subtle feedback like button taps, toggles.
	 * Use for: Successful minor actions, selection changes.
	 */
	async light(): Promise<void> {
		if (!isHapticsAvailable()) return;
		try {
			await Haptics.impact({ style: ImpactStyle.Light });
		} catch {
			// Silently fail if haptics not supported
		}
	},

	/**
	 * Medium impact - for moderate feedback.
	 * Use for: Navigation changes, tab switches, form submissions.
	 */
	async medium(): Promise<void> {
		if (!isHapticsAvailable()) return;
		try {
			await Haptics.impact({ style: ImpactStyle.Medium });
		} catch {
			// Silently fail if haptics not supported
		}
	},

	/**
	 * Heavy impact - for significant feedback.
	 * Use for: Destructive actions confirmations, errors.
	 */
	async heavy(): Promise<void> {
		if (!isHapticsAvailable()) return;
		try {
			await Haptics.impact({ style: ImpactStyle.Heavy });
		} catch {
			// Silently fail if haptics not supported
		}
	},

	/**
	 * Success pattern - double light tap.
	 * Use for: Successfully adding a card, completing a scan.
	 */
	async success(): Promise<void> {
		if (!isHapticsAvailable()) return;
		try {
			await Haptics.notification({ type: NotificationType.Success });
		} catch {
			// Fallback to double light tap
			await Haptics.impact({ style: ImpactStyle.Light });
			setTimeout(() => Haptics.impact({ style: ImpactStyle.Light }), 100);
		}
	},

	/**
	 * Warning feedback.
	 * Use for: Card not found in catalog, retry needed.
	 */
	async warning(): Promise<void> {
		if (!isHapticsAvailable()) return;
		try {
			await Haptics.notification({ type: NotificationType.Warning });
		} catch {
			// Fallback to medium impact
			await Haptics.impact({ style: ImpactStyle.Medium });
		}
	},

	/**
	 * Error feedback.
	 * Use for: OCR failed, network error, scan failed.
	 */
	async error(): Promise<void> {
		if (!isHapticsAvailable()) return;
		try {
			await Haptics.notification({ type: NotificationType.Error });
		} catch {
			// Fallback to heavy impact
			await Haptics.impact({ style: ImpactStyle.Heavy });
		}
	},

	/**
	 * Selection changed - for pickers, dropdowns.
	 * Use for: Changing condition, selecting a card from results.
	 */
	async selection(): Promise<void> {
		if (!isHapticsAvailable()) return;
		try {
			await Haptics.selectionStart();
			await Haptics.selectionChanged();
			await Haptics.selectionEnd();
		} catch {
			// Fallback to light tap
			await Haptics.impact({ style: ImpactStyle.Light });
		}
	},

	/**
	 * Vibrate with custom pattern.
	 * @param duration - Duration in milliseconds (Android only)
	 */
	async vibrate(duration: number = 50): Promise<void> {
		if (!isHapticsAvailable()) return;
		try {
			await Haptics.vibrate({ duration });
		} catch {
			// Not supported on all platforms
		}
	},

	/**
	 * Trigger haptic when a specific action succeeds.
	 * Combines success vibration with optional callback.
	 */
	async onTap<T>(callback: () => T | Promise<T>): Promise<T> {
		await this.light();
		return callback();
	},

	/**
	 * Trigger haptic when a destructive action is confirmed.
	 * Combines heavy vibration with optional callback.
	 */
	async onDestructive<T>(callback: () => T | Promise<T>): Promise<T> {
		await this.heavy();
		return callback();
	}
};

/**
 * Haptic patterns for common app actions.
 * Pre-configured patterns for consistent UX.
 */
export const hapticPatterns = {
	/** Card successfully scanned and added */
	cardScanned: () => haptics.success(),

	/** Card scan failed (OCR error, not found, etc.) */
	cardScanFailed: () => haptics.error(),

	/** Camera capture started */
	captureStarted: () => haptics.medium(),

	/** OCR processing started */
	ocrProcessing: () => haptics.light(),

	/** Match found for scanned card */
	cardMatchFound: () => haptics.success(),

	/** No match found for scanned card */
	cardMatchNotFound: () => haptics.warning(),

	/** Item added to collection */
	itemAdded: () => haptics.success(),

	/** Item removed from collection */
	itemRemoved: () => haptics.heavy(),

	/** Filter applied */
	filterApplied: () => haptics.light(),

	/** Tab/navigation changed */
	navigationChanged: () => haptics.light(),

	/** Button pressed (general) */
	buttonPress: () => haptics.light(),

	/** Long press detected */
	longPress: () => haptics.medium(),

	/** Swipe action completed */
	swipeAction: () => haptics.medium(),

	/** Pull to refresh triggered */
	pullToRefresh: () => haptics.light(),

	/** Form validation error */
	validationError: () => haptics.warning()
};

export default haptics;
