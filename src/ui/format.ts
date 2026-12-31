import { near } from "../engine/matrix";

/** Nombre entier, avec un vrai signe moins. Entre deux entiers, pendant un mouvement : « ≈ 4 », jamais de décimales (R-19). */
export function formatNumber(x: number): string {
  const whole = Math.round(x);
  return (near(x, whole) ? "" : "≈ ") + (whole < 0 ? "−" : "") + Math.abs(whole);
}
