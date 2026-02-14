/**
 * Camera wrapper for Capacitor.
 *
 * Provides camera capture functionality with permission handling and error management.
 * Works on native mobile platforms and gracefully falls back on web browser.
 */

import { Camera, CameraResultType, CameraSource, type Photo } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

export interface CaptureResult {
	/** Base64 data URL of the captured image */
	dataUrl: string;
	/** Local file path (native only) */
	path: string | null;
	/** Image format (jpeg, png) */
	format: string;
}

export interface CameraPermissionStatus {
	granted: boolean;
	canAskAgain: boolean;
	reason?: string;
}

/**
 * Check if camera is available on this platform.
 */
export function isCameraAvailable(): boolean {
	return Capacitor.isNativePlatform();
}

/**
 * Check if running in web browser (not native).
 */
export function isWebPlatform(): boolean {
	return !Capacitor.isNativePlatform();
}

/**
 * Camera utilities with permission handling.
 */
export const camera = {
	/**
	 * Check current camera permissions.
	 */
	async checkPermissions(): Promise<CameraPermissionStatus> {
		try {
			const permissions = await Camera.checkPermissions();

			return {
				granted: permissions.camera === 'granted',
				canAskAgain: permissions.camera !== 'denied',
				reason: permissions.camera
			};
		} catch (error) {
			console.error('[Camera] Error checking permissions:', error);
			return {
				granted: false,
				canAskAgain: false,
				reason: 'Error checking permissions'
			};
		}
	},

	/**
	 * Request camera permissions from user.
	 * Returns true if permission is granted.
	 */
	async requestPermissions(): Promise<boolean> {
		try {
			const permissions = await Camera.requestPermissions();
			return permissions.camera === 'granted';
		} catch (error) {
			console.error('[Camera] Error requesting permissions:', error);
			return false;
		}
	},

	/**
	 * Capture a photo from camera.
	 * Automatically requests permissions if needed.
	 * @returns CaptureResult or null if cancelled/error
	 */
	async capturePhoto(): Promise<CaptureResult | null> {
		try {
			// Take photo - Capacitor will request permissions automatically
			const photo: Photo = await Camera.getPhoto({
				quality: 90,
				allowEditing: false,
				resultType: CameraResultType.DataUrl,
				source: CameraSource.Camera,
				saveToGallery: false,
				correctOrientation: true
			});

			return {
				dataUrl: photo.dataUrl ?? '',
				path: photo.path ?? null,
				format: photo.format
			};
		} catch (error: any) {
			// User cancelled
			if (error?.message?.includes('User cancelled')) {
				console.log('[Camera] User cancelled photo capture');
				return null;
			}

			// Permission denied
			if (error?.message?.includes('Permission') || error?.message?.includes('denied')) {
				console.warn('[Camera] Permission denied');
				throw new Error('PERMISSION_DENIED');
			}

			console.error('[Camera] Error capturing photo:', error);
			throw new Error(error?.message || 'Failed to capture photo');
		}
	},

	/**
	 * Pick an image from gallery.
	 * Useful for testing or when user wants to use existing photo.
	 */
	async pickFromGallery(): Promise<CaptureResult | null> {
		try {
			const photo: Photo = await Camera.getPhoto({
				quality: 90,
				allowEditing: false,
				resultType: CameraResultType.DataUrl,
				source: CameraSource.Photos,
				correctOrientation: true
			});

			return {
				dataUrl: photo.dataUrl ?? '',
				path: photo.path ?? null,
				format: photo.format
			};
		} catch (error: any) {
			if (error?.message?.includes('User cancelled')) {
				return null;
			}

			console.error('[Camera] Error picking from gallery:', error);
			throw new Error(error?.message || 'Failed to pick image');
		}
	},

	/**
	 * Get a user-friendly error message for permission denial.
	 */
	getPermissionDeniedMessage(): string {
		return 'Se requiere acceso a la cámara para escanear cartas. Por favor, habilita el permiso en Configuración.';
	}
};

export default camera;
