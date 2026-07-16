export interface RGB {
  r: number;
  g: number;
  b: number;
}

export const PALETTE: RGB[] = [
  { r: 255, g: 255, b: 255 }, // Index 0: White
  { r: 0, g: 0, b: 0 },       // Index 1: Black
  { r: 255, g: 0, b: 0 },     // Index 2: Red
  { r: 255, g: 255, b: 0 },   // Index 3: Yellow
];

export const COLOR_INDEX = {
  WHITE: 0,
  BLACK: 1,
  RED: 2,
  YELLOW: 3,
};

export const TAG_WIDTH = 200;
export const TAG_HEIGHT = 200;

export interface DeviceProfile {
  id: string;
  name: string;
  width: number;
  height: number;
  previewType: 'keychain' | 'badge' | 'card';
}

export const DEVICE_PROFILES: DeviceProfile[] = [
  {
    id: 'nfc_epaper_keychain',
    name: 'NFC E-INK KEYCHAIN',
    width: 200,
    height: 200,
    previewType: 'keychain',
  },
  /*
  {
    id: 'nfc_epaper_badge',
    name: 'NFC E-INK BADGE',
    width: 296,
    height: 128,
    previewType: 'badge',
  },
  {
    id: 'nfc_epaper_card',
    name: 'NFC E-INK CARD',
    width: 400,
    height: 300,
    previewType: 'card',
  },
  */
];

