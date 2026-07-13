import jpeg from 'jpeg-js';
import UPNG from '@pdf-lib/upng';
import { RGB, TAG_WIDTH, TAG_HEIGHT } from '../constants/tagProfile';
import { floydSteinbergDither } from './bwryDither';
import { packBuffer, PackedData } from './bufferPacker';

declare const atob: (str: string) => string;

/**
 * Decodes a base64-encoded image string into a raw binary buffer.
 * Automatically handles and strips data URL prefixes.
 */
export function base64ToUint8Array(base64: string): Uint8Array {
  const base64Data = base64.replace(/^data:image\/[a-z]+;base64,/, '');
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export interface PipelineResult {
  rgbPixels: RGB[];          // Resized 200x200 RGB pixels
  ditheredIndices: number[]; // 200x200 palette indices (0=W, 1=B, 2=R, 3=Y)
  packedData: PackedData;     // Packed bit-plane buffer data
}

/**
 * Core image processing pipeline for Lumina.
 * Performs decoding (supporting both JPEG and PNG), hard-resizing to 200x200, 
 * Floyd-Steinberg dithering, and buffer packing.
 */
export function processImagePipeline(base64: string, zoom: number = 1.0, rotation: number = 0): PipelineResult {
  // 1. Decode base64 string to a binary buffer
  const buffer = base64ToUint8Array(base64);

  let srcWidth = 0;
  let srcHeight = 0;
  let srcData: Uint8Array;

  // Detect image format using magic bytes:
  // PNG: 89 50 4E 47 (0x89, 'P', 'N', 'G')
  const isPNG = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;

  if (isPNG) {
    const arrayBuffer = buffer.byteOffset === 0 && buffer.byteLength === buffer.buffer.byteLength
      ? buffer.buffer
      : buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
    const png = UPNG.decode(arrayBuffer as ArrayBuffer);
    srcData = new Uint8Array(UPNG.toRGBA8(png)[0]);
    srcWidth = png.width;
    srcHeight = png.height;
  } else {
    // Default to JPEG
    const rawImage = jpeg.decode(buffer, { useTArray: true });
    srcData = rawImage.data;
    srcWidth = rawImage.width;
    srcHeight = rawImage.height;
  }

  // 3. Resize decoded pixel data to exactly 200x200 with zoom, crop, and rotation
  const rgbPixels: RGB[] = [];
  const cropSize = Math.min(srcWidth, srcHeight) / zoom;
  const offsetX = (srcWidth - cropSize) / 2;
  const offsetY = (srcHeight - cropSize) / 2;

  for (let y = 0; y < TAG_HEIGHT; y++) {
    for (let x = 0; x < TAG_WIDTH; x++) {
      // Normalize to [-0.5, 0.5]
      const nx = (x / (TAG_WIDTH - 1)) - 0.5;
      const ny = (y / (TAG_HEIGHT - 1)) - 0.5;

      // Apply rotation
      let rx = nx;
      let ry = ny;
      if (rotation === 90) {
        rx = -ny;
        ry = nx;
      } else if (rotation === 180) {
        rx = -nx;
        ry = -ny;
      } else if (rotation === 270) {
        rx = ny;
        ry = -nx;
      }

      // Map back to [0, 1] relative to cropped box
      const cx = rx + 0.5;
      const cy = ry + 0.5;

      // Calculate absolute source pixel coordinates
      const srcX = Math.min(srcWidth - 1, Math.max(0, Math.floor(offsetX + cx * cropSize)));
      const srcY = Math.min(srcHeight - 1, Math.max(0, Math.floor(offsetY + cy * cropSize)));
      const srcIdx = (srcY * srcWidth + srcX) * 4;

      rgbPixels.push({
        r: srcData[srcIdx],
        g: srcData[srcIdx + 1],
        b: srcData[srcIdx + 2],
      });
    }
  }

  // 4. Apply Floyd-Steinberg error-diffusion dither over BWRY palette
  const ditheredIndices = floydSteinbergDither(rgbPixels, TAG_WIDTH, TAG_HEIGHT);

  // 5. Pack indices into the tag bit-planes
  const packedData = packBuffer(ditheredIndices, TAG_WIDTH, TAG_HEIGHT);

  return {
    rgbPixels,
    ditheredIndices,
    packedData,
  };
}
