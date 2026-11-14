/** Bentuk bantu untuk ilustrasi SVG. */
export function sparkle(cx: number, cy: number, r: number): string {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`;
}

/** Palet pastel ilustrasi (selaras design.md §2.1: rose quartz + serenity). */
export const PASTEL = {
  rose: '#f7cac9',
  roseDeep: '#f2a7b3',
  serenity: '#92a8d1',
  serenitySoft: '#c9d6ef',
  lilac: '#c9b6e8',
  mint: '#bfe6dc',
  butter: '#fbe7a6',
  hairLilac: '#8f7cc8',
  hairBlue: '#6f8fd0',
  hairPink: '#e48aa6',
  hairDark: '#4a4560',
};
