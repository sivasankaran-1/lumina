import { create } from 'zustand';
import { processImagePipeline } from '../modules/imagePipeline';
import { nfcTransport, NFCTransportProgress } from '../modules/nfcTransport';
import { PackedData } from '../modules/bufferPacker';

interface RenderJobState {
  originalImageUri: string | null;
  imageBase64: string | null;
  ditheredIndices: number[] | null;
  packedData: PackedData | null;
  isProcessing: boolean;
  nfcState: NFCTransportProgress;
  isMockMode: boolean;

  setMockMode: (isMock: boolean) => void;
  setImage: (uri: string, base64: string) => void;
  clearImage: () => void;
  processSelectedImage: () => Promise<void>;
  writeToTag: () => Promise<void>;
  resetNfcState: () => void;
}

export const useRenderJob = create<RenderJobState>((set, get) => ({
  originalImageUri: null,
  imageBase64: null,
  ditheredIndices: null,
  packedData: null,
  isProcessing: false,
  nfcState: { status: 'idle', progress: 0 },
  isMockMode: true, // Default to true so the POC is 100% testable out-of-the-box

  setMockMode: (isMock) => set({ isMockMode: isMock }),

  setImage: (uri, base64) =>
    set({
      originalImageUri: uri,
      imageBase64: base64,
      ditheredIndices: null,
      packedData: null,
    }),

  clearImage: () =>
    set({
      originalImageUri: null,
      imageBase64: null,
      ditheredIndices: null,
      packedData: null,
      nfcState: { status: 'idle', progress: 0 },
    }),

  processSelectedImage: async () => {
    const { imageBase64 } = get();
    if (!imageBase64) return;

    set({ isProcessing: true });
    try {
      // Yield to let UI update and show a loader before starting CPU-intensive work
      await new Promise<void>((resolve) => setTimeout(() => resolve(), 50));
      const result = processImagePipeline(imageBase64);
      set({
        ditheredIndices: result.ditheredIndices,
        packedData: result.packedData,
        isProcessing: false,
      });
    } catch (err) {
      console.error('Failed to process image:', err);
      set({ isProcessing: false });
    }
  },

  writeToTag: async () => {
    const { packedData, isMockMode } = get();
    if (!packedData) {
      set({
        nfcState: {
          status: 'failure',
          progress: 0,
          errorMessage: 'No packed image data available. Please process an image first.',
        },
      });
      return;
    }

    try {
      await nfcTransport.writeTag(
        packedData.concatenated,
        isMockMode,
        (nfcState) => {
          set({ nfcState });
        }
      );
    } catch (err: any) {
      console.error('NFC Write Action Error:', err);
    }
  },

  resetNfcState: () => set({ nfcState: { status: 'idle', progress: 0 } }),
}));
