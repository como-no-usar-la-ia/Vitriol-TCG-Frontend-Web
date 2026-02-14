/**
 * OCR wrapper for Tesseract.js.
 *
 * Provides text extraction from card images with progress tracking.
 * Uses WebWorkers for non-blocking OCR processing.
 */

import { createWorker, type Worker, type RecognizeResult } from 'tesseract.js';

export interface OCRResult {
	/** Extracted text (cleaned) */
	text: string;
	/** Raw extracted text */
	rawText: string;
	/** OCR confidence (0-100) */
	confidence: number;
	/** Processing time in ms */
	processingTime: number;
}

export interface OCRProgress {
	/** Progress percentage (0-100) */
	progress: number;
	/** Current status message */
	status: string;
}

export interface OCROptions {
	/** Progress callback */
	onProgress?: (progress: OCRProgress) => void;
	/** Language for OCR (default: 'eng') */
	language?: string;
}

// Singleton worker instance
let workerInstance: Worker | null = null;
let isInitializing = false;
let isReady = false;

// Timeout for operations (30 seconds)
const OCR_TIMEOUT = 30000;

/**
 * OCR utilities with Tesseract.js.
 */
export const ocr = {
	/**
	 * Check if OCR worker is ready.
	 */
	isReady(): boolean {
		return isReady && workerInstance !== null;
	},

	/**
	 * Initialize the OCR worker.
	 * Should be called once when the app starts or before first scan.
	 * @param onProgress Optional progress callback for initialization
	 */
	async initialize(onProgress?: (progress: OCRProgress) => void): Promise<void> {
		if (isReady && workerInstance) {
			return;
		}

		if (isInitializing) {
			// Wait for existing initialization to complete
			let attempts = 0;
			while (isInitializing && attempts < 100) {
				await new Promise(resolve => setTimeout(resolve, 300));
				attempts++;
			}
			if (isInitializing) {
				throw new Error('OCR initialization timeout');
			}
			return;
		}

		isInitializing = true;

		try {
			onProgress?.({ progress: 0, status: 'Iniciando OCR...' });

			// Create worker with timeout
			const workerPromise = createWorker('eng', 1, {
				logger: (m) => {
					console.log('[OCR]', m.status, m.progress);
					if (m.status === 'loading tesseract core') {
						onProgress?.({ progress: 10, status: 'Cargando núcleo OCR...' });
					} else if (m.status === 'initializing tesseract') {
						onProgress?.({ progress: 30, status: 'Inicializando OCR...' });
					} else if (m.status === 'loading language traineddata') {
						onProgress?.({ progress: 50, status: 'Cargando idioma...' });
					} else if (m.status === 'initializing api') {
						onProgress?.({ progress: 80, status: 'Preparando API...' });
					} else if (m.status === 'ready') {
						onProgress?.({ progress: 100, status: 'OCR listo' });
					}
				}
			});

			// Race with timeout
			workerInstance = await Promise.race([
				workerPromise,
				new Promise<null>((_, reject) =>
					setTimeout(() => reject(new Error('OCR initialization timeout')), OCR_TIMEOUT)
				)
			]) as Worker;

			isReady = true;
			onProgress?.({ progress: 100, status: 'OCR listo' });
		} catch (error) {
			console.error('[OCR] Error initializing worker:', error);
			workerInstance = null;
			isReady = false;
			throw error;
		} finally {
			isInitializing = false;
		}
	},

	/**
	 * Terminate the OCR worker to free resources.
	 */
	async terminate(): Promise<void> {
		if (workerInstance) {
			await workerInstance.terminate();
			workerInstance = null;
			isReady = false;
		}
	},

	/**
	 * Extract text from an image.
	 * @param imageData Base64 data URL or image URL
	 * @param options OCR options including progress callback
	 * @returns OCR result with extracted text and confidence
	 */
	async recognize(
		imageData: string,
		options: OCROptions = {}
	): Promise<OCRResult> {
		const { onProgress } = options;

		// Ensure worker is initialized
		if (!workerInstance || !isReady) {
			onProgress?.({ progress: 0, status: 'Inicializando OCR...' });
			await this.initialize(onProgress);
		}

		if (!workerInstance) {
			throw new Error('OCR worker not available');
		}

		const startTime = Date.now();

		try {
			onProgress?.({ progress: 10, status: 'Analizando imagen...' });

			// Run OCR with timeout
			const recognizePromise = workerInstance.recognize(imageData, {}, {
				text: true,
				blocks: false,
				hocr: false,
				tsv: false
			});

			const result = await Promise.race([
				recognizePromise,
				new Promise<null>((_, reject) =>
					setTimeout(() => reject(new Error('OCR timeout')), OCR_TIMEOUT)
				)
			]) as RecognizeResult;

			const processingTime = Date.now() - startTime;
			const rawText = result.data.text;
			const confidence = result.data.confidence;

			// Clean up the extracted text
			const text = this.cleanCardText(rawText);

			onProgress?.({ progress: 100, status: 'Completado' });

			console.log('[OCR] Result:', { text, confidence, processingTime });

			return {
				text,
				rawText,
				confidence,
				processingTime
			};
		} catch (error) {
			console.error('[OCR] Error recognizing text:', error);
			throw error;
		}
	},

	/**
	 * Clean up extracted text to improve card name matching.
	 */
	cleanCardText(rawText: string): string {
		let text = rawText;

		// Remove multiple spaces
		text = text.replace(/\s+/g, ' ');

		// Remove leading/trailing whitespace
		text = text.trim();

		// Try to extract the first line (usually the card name)
		const lines = text.split('\n');
		if (lines.length > 0 && lines[0].length > 2 && lines[0].length < 50) {
			text = lines[0].trim();
		}

		return text;
	},

	/**
	 * Get multiple potential card name candidates from OCR result.
	 */
	getCandidates(rawText: string, maxCandidates: number = 3): string[] {
		const lines = rawText.split('\n').map(l => this.cleanCardText(l)).filter(l => l.length >= 3);

		// Sort by length (shorter lines are more likely card names)
		lines.sort((a, b) => a.length - b.length);

		return lines.slice(0, maxCandidates);
	}
};

export default ocr;
