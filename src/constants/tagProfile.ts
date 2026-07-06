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
