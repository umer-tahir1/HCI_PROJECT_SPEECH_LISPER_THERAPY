// Colour palettes. There is NO red/error token on purpose (see master plan §4.6).
// `gentle` (warm yellow) is used for "close / try again".
export interface Palette {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  success: string;
  gentle: string;
  text: string;
  textMuted: string;
  calm: string;
  border: string;
}

/** Bright: saturated and playful. Default for lisp / general tracks. */
export const brightPalette: Palette = {
  background: '#FFF8E7',
  surface: '#FFFFFF',
  primary: '#1D63C9',
  secondary: '#7B3FC4',
  accent: '#F28C28',
  success: '#187A42',
  gentle: '#FFD35C',
  text: '#1F2A44',
  textMuted: '#4A5568',
  calm: '#A8D8E8',
  border: '#D9CDB5',
};

/** Soft: pastel, low saturation. Default for autism / both tracks. */
export const softPalette: Palette = {
  background: '#F4F1EA',
  surface: '#FBFAF7',
  primary: '#3F6FA3',
  secondary: '#6B5A98',
  accent: '#E3B87F',
  success: '#3D7A5B',
  gentle: '#F3E3B0',
  text: '#2E3A4D',
  textMuted: '#55606F',
  calm: '#CFE3EA',
  border: '#DAD5C8',
};

export const palettes = { bright: brightPalette, soft: softPalette } as const;
