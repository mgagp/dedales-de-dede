/** Nombre à la française : virgule décimale, vrai signe moins, deux décimales au plus. */
export function formatNumber(x: number): string {
  const rounded = Math.round(x * 100) / 100;
  return (rounded < 0 ? "−" : "") + String(Math.abs(rounded)).replace(".", ",");
}
