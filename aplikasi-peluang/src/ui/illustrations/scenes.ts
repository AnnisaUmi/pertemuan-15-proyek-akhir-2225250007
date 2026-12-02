/** Bentuk bantu untuk ilustrasi SVG. */
export function sparkle(cx: number, cy: number, r: number): string {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`;
}

/** Palet ilustrasi tema "biru langit-putih": biru langit, biru tua, putih awan, dengan kilau kuning matahari. */
export const PASTEL = {
  rose: '#bae6fd',
  roseDeep: '#0ea5e9',
  serenity: '#38bdf8',
  serenitySoft: '#e0f2fe',
  lilac: '#fcd34d',
  mint: '#7dd3fc',
  butter: '#fde68a',
  hairLilac: '#1e3a5f',
  hairBlue: '#0369a1',
  hairPink: '#38bdf8',
  hairDark: '#0c2a43',
};
