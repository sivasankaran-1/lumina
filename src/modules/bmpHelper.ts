import { PALETTE, TAG_WIDTH, TAG_HEIGHT } from '../constants/tagProfile';

declare const btoa: (str: string) => string;

/**
 * Converts an array of BWRY color indices (0 to 3) into a Base64-encoded 24-bit BMP image string.
 * This BMP is constructed top-down (negative height) and in BGR order.
 * Since the width is 200 pixels, the row stride is 600 bytes, which is already a multiple of 4,
 * meaning no row padding is required.
 */
export function indicesToBmpBase64(
  indices: number[],
  width: number = TAG_WIDTH,
  height: number = TAG_HEIGHT
): string {
  const pixelDataSize = width * height * 3; // 200 * 200 * 3 = 120,000 bytes (BGR)
  const fileSize = 54 + pixelDataSize;      // Header (54 bytes) + pixel data
  const buffer = new Uint8Array(fileSize);

  // --- BMP Header (14 bytes) ---
  buffer[0] = 0x42; // 'B'
  buffer[1] = 0x4D; // 'M'
  // File size
  buffer[2] = fileSize & 0xff;
  buffer[3] = (fileSize >> 8) & 0xff;
  buffer[4] = (fileSize >> 16) & 0xff;
  buffer[5] = (fileSize >> 24) & 0xff;
  // Offset to pixel data (54 bytes)
  buffer[10] = 54;

  // --- DIB Header (40 bytes - BITMAPINFOHEADER) ---
  buffer[14] = 40; // Header size
  // Width
  buffer[18] = width & 0xff;
  buffer[19] = (width >> 8) & 0xff;
  buffer[20] = (width >> 16) & 0xff;
  buffer[21] = (width >> 24) & 0xff;
  // Height (set negative for top-down scanning order)
  const negHeight = -height;
  buffer[22] = negHeight & 0xff;
  buffer[23] = (negHeight >> 8) & 0xff;
  buffer[24] = (negHeight >> 16) & 0xff;
  buffer[25] = (negHeight >> 24) & 0xff;

  buffer[26] = 1;  buffer[27] = 0; // Color planes (must be 1)
  buffer[28] = 24; buffer[29] = 0; // Bits per pixel (24-bit BGR)
  // Compression (0 = BI_RGB, uncompressed)
  buffer[30] = 0; buffer[31] = 0; buffer[32] = 0; buffer[33] = 0;
  // Image size
  buffer[34] = pixelDataSize & 0xff;
  buffer[35] = (pixelDataSize >> 8) & 0xff;
  buffer[36] = (pixelDataSize >> 16) & 0xff;
  buffer[37] = (pixelDataSize >> 24) & 0xff;

  // --- Pixel Data (BGR order) ---
  let destIdx = 54;
  for (let i = 0; i < indices.length; i++) {
    const colorIdx = indices[i];
    const color = PALETTE[colorIdx];

    // BMP format stores colors in Blue, Green, Red order
    buffer[destIdx++] = color.b;
    buffer[destIdx++] = color.g;
    buffer[destIdx++] = color.r;
  }

  // --- Convert to Base64 ---
  let binary = '';
  const len = buffer.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  return btoa(binary);
}
