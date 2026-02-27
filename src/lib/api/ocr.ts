/**
 * OCR API client for text extraction from card images.
 *
 * Uses the backend OCR service (RapidOCR) instead of client-side Tesseract.js
 * for better performance on mobile devices.
 */

import { api } from './client';

export interface OCRTextCandidate {
	text: string;
	confidence: number;
	bbox?: number[];
}

export interface SetInfo {
	set_code: string | null;
	collector_number: string | null;
	raw_text: string;
}

export interface OCRResponse {
	text: string;
	confidence: number;
	processing_time_ms: number;
	candidates: OCRTextCandidate[];
	region_used: string;
	image_dimensions?: [number, number];
	set_info?: SetInfo;
	/** Detected card language ISO code (e.g. "es", "fr", "de"). Only present when region="auto". */
	detected_language?: string | null;
	/** English canonical name resolved from a non-English OCR text via translation lookup. Only present when card was detected as non-English and a match was found. */
	canonical_name?: string | null;
}

export interface OCRError {
	error: string;
	message: string;
	detail?: string;
}

/**
 * Extract text from a card image using the backend OCR service.
 *
 * @param imageBase64 - Base64-encoded image data URL (data:image/jpeg;base64,...)
 * @param region - Region to focus on: "top" (card name), "bottom" (set info), "full", or "auto" (both)
 * @param game - Game identifier ("mtg", "lairen", etc.) for game-specific parsing
 * @returns OCR response with extracted text, candidates, and optionally set_info
 * @throws Error if the request fails
 */
export async function extractText(
	imageBase64: string,
	region: 'top' | 'bottom' | 'full' | 'auto' = 'auto',
	game?: string
): Promise<OCRResponse> {
	try {
		const body: Record<string, unknown> = { image: imageBase64, region };
		if (game) body.game = game;
		const response = await api.post<OCRResponse>('/ocr/extract', body);
		return response;
	} catch (error: any) {
		console.error('[OCR API] Error extracting text:', error);

		// Parse error details if available
		const errorMessage = error?.detail || error?.message || 'Error al procesar la imagen';
		throw new Error(errorMessage);
	}
}

/**
 * Check if the OCR service is available.
 *
 * @returns true if the service is healthy
 */
export async function checkOCRHealth(): Promise<boolean> {
	try {
		await api.get('/ocr/health');
		return true;
	} catch (error) {
		console.error('[OCR API] Health check failed:', error);
		return false;
	}
}

export const ocrApi = {
	extractText,
	checkHealth: checkOCRHealth
};
