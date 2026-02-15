/**
 * Image cropping utility for card scanning.
 *
 * Crops the captured image to a card-shaped region (5:7 aspect ratio)
 * centered in the image, before sending to the backend OCR.
 */

/**
 * Crop an image to a card-shaped region in the center.
 *
 * The camera captures the full scene, but we only want the card area.
 * Since the user frames the card using the overlay guide, the card
 * should be roughly centered. We crop to a 5:7 rectangle that fills
 * about 70% of the image width, centered horizontally and slightly
 * above center vertically (to match where users hold cards).
 *
 * @param dataUrl - Base64 data URL of the captured image
 * @returns Cropped data URL containing the card region
 */
export function cropToCardRegion(
	dataUrl: string,
): Promise<string> {
	return new Promise((resolve) => {
		const img = new globalThis.Image();
		img.onload = () => {
			try {
				const imgW = img.width;
				const imgH = img.height;

				// Target: card-shaped rectangle (5:7) covering ~70% of image width
				const cropW = Math.round(imgW * 0.70);
				const cropH = Math.round(cropW * (7 / 5));

				// If crop would be taller than image, constrain by height
				let finalW = cropW;
				let finalH = cropH;
				if (finalH > imgH * 0.95) {
					finalH = Math.round(imgH * 0.95);
					finalW = Math.round(finalH * (5 / 7));
				}

				// Center horizontally, shift DOWN vertically.
				// The camera sensor captures a wider area than the preview shows,
				// with extra space at the top. Offset down by 10% to compensate.
				const cropX = Math.round((imgW - finalW) / 2);
				const cropY = Math.min(
					Math.round((imgH - finalH) / 2 + imgH * 0.10),
					imgH - finalH
				);

				// Clamp
				const clampedW = Math.min(finalW, imgW - cropX);
				const clampedH = Math.min(finalH, imgH - cropY);

				console.log(`[image-crop] Image ${imgW}x${imgH} -> crop ${clampedW}x${clampedH} at (${cropX},${cropY})`);

				const canvas = document.createElement('canvas');
				canvas.width = clampedW;
				canvas.height = clampedH;
				const ctx = canvas.getContext('2d');
				if (!ctx) {
					resolve(dataUrl);
					return;
				}

				ctx.drawImage(img, cropX, cropY, clampedW, clampedH, 0, 0, clampedW, clampedH);
				resolve(canvas.toDataURL('image/jpeg', 0.9));
			} catch (e) {
				console.error('[image-crop] Error cropping:', e);
				resolve(dataUrl);
			}
		};
		img.onerror = () => {
			console.error('[image-crop] Failed to load image');
			resolve(dataUrl);
		};
		img.src = dataUrl;
	});
}
