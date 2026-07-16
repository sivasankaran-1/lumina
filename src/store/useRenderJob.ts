import { create } from 'zustand';
import { processImagePipeline } from '../modules/imagePipeline';
import { nfcTransport, NFCTransportProgress } from '../modules/nfcTransport';
import { PackedData } from '../modules/bufferPacker';
import { DEVICE_PROFILES } from '../constants/tagProfile';

export interface RecentDesign {
  id: string;
  title: string;
  imageBase64: string;
  url: string;
  ditheredIndices: number[];
  date: string;
}

interface RenderJobState {
  // Navigation & Screen Management
  currentScreen: 'home' | 'select_image' | 'crop' | 'settings' | 'write' | 'unsupported_tag' | 'connection_lost';
  
  // Image & Dithering States
  originalImageUri: string | null;
  imageBase64: string | null;
  ditheredIndices: number[] | null;
  packedData: PackedData | null;
  isProcessing: boolean;
  
  // Crop & Transfrom States
  zoom: number;
  rotation: number; // 0, 90, 180, 270
  
  // Rendering settings
  brightness: number; // 0 to 100
  contrast: number;   // 0 to 100

  // NFC & Hardware emulation
  nfcState: NFCTransportProgress;
  isMockMode: boolean;
  selectedDeviceId: string;

  // Mocked list of designs for screen view
  recentDesigns: RecentDesign[];

  // Action methods
  setScreen: (screen: 'home' | 'select_image' | 'crop' | 'settings' | 'write' | 'unsupported_tag' | 'connection_lost') => void;
  setMockMode: (isMock: boolean) => void;
  setSelectedDeviceId: (id: string) => void;
  setImage: (uri: string, base64: string) => void;
  clearImage: () => void;
  setZoom: (zoom: number) => void;
  setRotation: (rotation: number) => void;
  setBrightness: (b: number) => void;
  setContrast: (c: number) => void;
  processSelectedImage: () => Promise<void>;
  writeToTag: () => Promise<void>;
  resetNfcState: () => void;
  addRecentDesign: (design: RecentDesign) => void;
}

export const useRenderJob = create<RenderJobState>((set, get) => ({
  currentScreen: 'home',
  originalImageUri: null,
  imageBase64: null,
  ditheredIndices: null,
  packedData: null,
  isProcessing: false,
  zoom: 1.0,
  rotation: 0,
  brightness: 50,
  contrast: 50,
  nfcState: { status: 'idle', progress: 0 },
  isMockMode: true, // Default to true so the POC is 100% testable out-of-the-box
  selectedDeviceId: 'nfc_epaper_keychain',
  
  // Initial empty or basic recent designs list
  recentDesigns: [],

  setScreen: (screen) => set({ currentScreen: screen }),
  setMockMode: (isMock) => set({ isMockMode: isMock }),
  setSelectedDeviceId: (selectedDeviceId) => set({ selectedDeviceId }),

  setImage: (uri, base64) =>
    set({
      originalImageUri: uri,
      imageBase64: base64,
      ditheredIndices: null,
      packedData: null,
      zoom: 1.0,
      rotation: 0,
    }),

  clearImage: () =>
    set({
      originalImageUri: null,
      imageBase64: null,
      ditheredIndices: null,
      packedData: null,
      zoom: 1.0,
      rotation: 0,
      nfcState: { status: 'idle', progress: 0 },
    }),

  setZoom: (zoom) => set({ zoom }),
  setRotation: (rotation) => set({ rotation }),
  setBrightness: (brightness) => set({ brightness }),
  setContrast: (contrast) => set({ contrast }),

  processSelectedImage: async () => {
    const { imageBase64, zoom, rotation, selectedDeviceId } = get();
    if (!imageBase64) return;

    set({ isProcessing: true });
    try {
      // Yield to let UI update and show a loader before starting CPU-intensive work
      await new Promise<void>((resolve) => setTimeout(() => resolve(), 50));
      const profile = DEVICE_PROFILES.find((p) => p.id === selectedDeviceId) || DEVICE_PROFILES[0];
      const result = processImagePipeline(imageBase64, zoom, rotation, profile.width, profile.height);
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
  addRecentDesign: (design) => set((state) => ({ recentDesigns: [design, ...state.recentDesigns].slice(0, 10) })),
}));
