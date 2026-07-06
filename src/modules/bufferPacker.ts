import { COLOR_INDEX, TAG_WIDTH, TAG_HEIGHT } from '../constants/tagProfile';

export interface PackedData {
  bwPlane: Uint8Array;
  redPlane: Uint8Array;
  yellowPlane: Uint8Array;
  concatenated: Uint8Array;
}

/**
 * Packs 200x200 dithered pixel color indices into the multi-colour tag byte format.
 * Generates three separate bit-planes:
 * 1. Black/White plane (1 bit per pixel: 1 = Black, 0 = White by default)
 * 2. Red plane (1 bit per pixel: 1 = Red, 0 = Not Red by default)
 * 3. Yellow plane (1 bit per pixel: 1 = Yellow, 0 = Not Yellow by default)
 * 
 * Supports configurable inversion parameters for compatibility with various tag panels.
 */
export function packBuffer(
  indices: number[],
  width: number = TAG_WIDTH,
  height: number = TAG_HEIGHT,
  invertBW: boolean = false,      // false: 1=Black, 0=White/Other
  invertRed: boolean = false,     // false: 1=Red, 0=Not Red
  invertYellow: boolean = false   // false: 1=Yellow, 0=Not Yellow
): PackedData {
  const totalPixels = width * height;
  const planeSize = Math.ceil(totalPixels / 8); // 40000 / 8 = 5000 bytes

  const bwPlane = new Uint8Array(planeSize);
  const redPlane = new Uint8Array(planeSize);
  const yellowPlane = new Uint8Array(planeSize);

  // Initialize arrays according to their inversion defaults
  if (invertBW) bwPlane.fill(0xFF);
  if (invertRed) redPlane.fill(0xFF);
  if (invertYellow) yellowPlane.fill(0xFF);

  for (let i = 0; i < totalPixels; i++) {
    const pixelIndex = indices[i];
    const byteOffset = Math.floor(i / 8);
    const bitOffset = 7 - (i % 8); // MSB-first bit order

    const isBlack = pixelIndex === COLOR_INDEX.BLACK;
    const isRed = pixelIndex === COLOR_INDEX.RED;
    const isYellow = pixelIndex === COLOR_INDEX.YELLOW;

    // --- Black/White Plane ---
    if (isBlack) {
      if (invertBW) {
        bwPlane[byteOffset] &= ~(1 << bitOffset); // 0 = Black
      } else {
        bwPlane[byteOffset] |= (1 << bitOffset);  // 1 = Black
      }
    } else {
      if (invertBW) {
        bwPlane[byteOffset] |= (1 << bitOffset);  // 1 = White/Other
      } else {
        bwPlane[byteOffset] &= ~(1 << bitOffset); // 0 = White/Other
      }
    }

    // --- Red Plane ---
    if (isRed) {
      if (invertRed) {
        redPlane[byteOffset] &= ~(1 << bitOffset); // 0 = Red
      } else {
        redPlane[byteOffset] |= (1 << bitOffset);  // 1 = Red
      }
    } else {
      if (invertRed) {
        redPlane[byteOffset] |= (1 << bitOffset);  // 1 = Not Red
      } else {
        redPlane[byteOffset] &= ~(1 << bitOffset); // 0 = Not Red
      }
    }

    // --- Yellow Plane ---
    if (isYellow) {
      if (invertYellow) {
        yellowPlane[byteOffset] &= ~(1 << bitOffset); // 0 = Yellow
      } else {
        yellowPlane[byteOffset] |= (1 << bitOffset);  // 1 = Yellow
      }
    } else {
      if (invertYellow) {
        yellowPlane[byteOffset] |= (1 << bitOffset);  // 1 = Not Yellow
      } else {
        yellowPlane[byteOffset] &= ~(1 << bitOffset); // 0 = Not Yellow
      }
    }
  }

  // Concatenate planes into a single payload buffer (total 15,000 bytes)
  const concatenated = new Uint8Array(planeSize * 3);
  concatenated.set(bwPlane, 0);
  concatenated.set(redPlane, planeSize);
  concatenated.set(yellowPlane, planeSize * 2);

  return {
    bwPlane,
    redPlane,
    yellowPlane,
    concatenated,
  };
}
