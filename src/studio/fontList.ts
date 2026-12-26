/** All of them under the SIL Open Font License 1.1 (see THIRD_PARTY.md). The files are in ./fonts, unchanged. */
export const FONTS = [
  { id: 'lilita', name: 'Lilita One', file: 'LilitaOne-Regular.ttf' },
  { id: 'pacifico', name: 'Pacifico', file: 'Pacifico-Regular.ttf' },
  { id: 'poppins', name: 'Poppins', file: 'Poppins-ExtraBold.ttf' },
  { id: 'righteous', name: 'Righteous', file: 'Righteous-Regular.ttf' },
  { id: 'alfa', name: 'Alfa Slab One', file: 'AlfaSlabOne-Regular.ttf' },
] as const;
export type FontId = (typeof FONTS)[number]['id'];
