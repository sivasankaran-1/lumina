import { PALETTE, RGB, TAG_WIDTH, TAG_HEIGHT } from '../constants/tagProfile';

// Calculate Euclidean distance between two colors
function getDistance(c1: RGB, c2: RGB): number {
  return Math.sqrt((c1.r - c2.r) ** 2 + (c1.g - c2.g) ** 2 + (c1.b - c2.b) ** 2);
}

// Find closest color in the palette
function getClosestColorIndex(color: RGB): number {
  let minDistance = Infinity;
  let closestIndex = 0;
  for (let i = 0; i < PALETTE.length; i++) {
    const dist = getDistance(color, PALETTE[i]);
    if (dist < minDistance) {
      minDistance = dist;
      closestIndex = i;
    }
  }
  return closestIndex;
}

export function floydSteinbergDither(
  pixels: RGB[],
  width: number = TAG_WIDTH,
  height: number = TAG_HEIGHT
): number[] {
  // Create a copy of pixels as we will modify them to distribute error.
  // Use floating-point representations for color channels to accumulate errors.
  const tempPixels: RGB[] = pixels.map(p => ({ r: p.r, g: p.g, b: p.b }));
  const outputIndices: number[] = new Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const original = tempPixels[idx];

      // Bound color channels
      const clamped: RGB = {
        r: Math.max(0, Math.min(255, original.r)),
        g: Math.max(0, Math.min(255, original.g)),
        b: Math.max(0, Math.min(255, original.b)),
      };

      const closestColorIdx = getClosestColorIndex(clamped);
      outputIndices[idx] = closestColorIdx;
      const closest = PALETTE[closestColorIdx];

      // Calculate error
      const errR = clamped.r - closest.r;
      const errG = clamped.g - closest.g;
      const errB = clamped.b - closest.b;

      // Helper to add error to a neighbor
      const addError = (nx: number, ny: number, factor: number) => {
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const nidx = ny * width + nx;
          tempPixels[nidx].r += errR * factor;
          tempPixels[nidx].g += errG * factor;
          tempPixels[nidx].b += errB * factor;
        }
      };

      // Distribute error using Floyd-Steinberg kernel:
      //         *      7/16
      //  3/16  5/16    1/16
      addError(x + 1, y,     7 / 16);
      addError(x - 1, y + 1, 3 / 16);
      addError(x,     y + 1, 5 / 16);
      addError(x + 1, y + 1, 1 / 16);
    }
  }

  return outputIndices;
}
