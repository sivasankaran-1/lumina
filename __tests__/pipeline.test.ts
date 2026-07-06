import { floydSteinbergDither } from '../src/modules/bwryDither';
import { packBuffer } from '../src/modules/bufferPacker';
import { processImagePipeline } from '../src/modules/imagePipeline';
import { RGB } from '../src/constants/tagProfile';

describe('Lumina Pipeline Modules', () => {
  const width = 200;
  const height = 200;
  const totalPixels = width * height;

  test('floydSteinbergDither maps pixels to valid palette indices', () => {
    // Generate a simple gradient test image
    const pixels: RGB[] = [];
    for (let i = 0; i < totalPixels; i++) {
      pixels.push({
        r: (i % 255),
        g: ((i * 2) % 255),
        b: ((i * 3) % 255),
      });
    }

    const indices = floydSteinbergDither(pixels, width, height);

    expect(indices.length).toBe(totalPixels);
    indices.forEach((index) => {
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThanOrEqual(3); // BWRY (0, 1, 2, 3)
    });
  });

  test('bufferPacker correctly packs indices into bitplanes', () => {
    // Generate test indices: 25% White (0), 25% Black (1), 25% Red (2), 25% Yellow (3)
    const indices: number[] = [];
    for (let i = 0; i < totalPixels; i++) {
      indices.push(i % 4);
    }

    const packed = packBuffer(indices, width, height, false, false, false);

    // Plane sizes should be totalPixels / 8 (40000 / 8 = 5000 bytes)
    const expectedPlaneSize = totalPixels / 8;
    expect(packed.bwPlane.length).toBe(expectedPlaneSize);
    expect(packed.redPlane.length).toBe(expectedPlaneSize);
    expect(packed.yellowPlane.length).toBe(expectedPlaneSize);
    expect(packed.concatenated.length).toBe(expectedPlaneSize * 3);

    // Test specific pixel index mapping in the first byte
    // Indices for first 8 pixels: [0, 1, 2, 3, 0, 1, 2, 3]
    // 0 = White, 1 = Black, 2 = Red, 3 = Yellow
    // default BW plane: 1 = Black, 0 = White/Other. Bits: [0, 1, 0, 0, 0, 1, 0, 0] = 0b01000100 = 0x44
    expect(packed.bwPlane[0]).toBe(0x44);

    // default Red plane: 1 = Red, 0 = Other. Bits: [0, 0, 1, 0, 0, 0, 1, 0] = 0b00100010 = 0x22
    expect(packed.redPlane[0]).toBe(0x22);

    // default Yellow plane: 1 = Yellow, 0 = Other. Bits: [0, 0, 0, 1, 0, 0, 0, 1] = 0b00010001 = 0x11
    expect(packed.yellowPlane[0]).toBe(0x11);
  });

  test('bufferPacker handles plane inversion flags', () => {
    const indices = new Array(totalPixels).fill(1); // All Black (1)

    // Invert BW plane flag
    const packedInverted = packBuffer(indices, width, height, true, false, false);
    // Inverted BW: 0 = Black, 1 = White/Other. With all Black pixels, the BW plane should be all 0x00.
    expect(packedInverted.bwPlane[0]).toBe(0x00);
    expect(packedInverted.bwPlane[4999]).toBe(0x00);

    // Default BW: 1 = Black, 0 = White/Other. With all Black pixels, the BW plane should be all 0xFF.
    const packedDefault = packBuffer(indices, width, height, false, false, false);
    expect(packedDefault.bwPlane[0]).toBe(0xFF);
    expect(packedDefault.bwPlane[4999]).toBe(0xFF);
  });

  test('processImagePipeline correctly handles PNG base64 format', () => {
    // 1x1 black pixel PNG image in base64 format
    const pngBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    // Decodes, resizes/stretches to 200x200, and completes the pipeline
    const result = processImagePipeline(pngBase64);

    expect(result.rgbPixels.length).toBe(totalPixels);
    expect(result.ditheredIndices.length).toBe(totalPixels);
    expect(result.packedData.concatenated.length).toBe(15000);
  });
});
