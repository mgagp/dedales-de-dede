/** Tous les réglages de jouabilité vivent ici. */
export const CONFIG = {
  /** Les flèches se posent sur les nombres entiers, entre −limit et +limit (R-19). */
  limit: 4,
  /** Aire à atteindre dans les deux défis de la scène « L'aire ». */
  /** Le même 6 que dans « La machine », et le rectangle 3 × 2 de « Le carreau disparu » : un seul nombre à suivre. */
  areaGoal: 6,
  signedGoal: -2,
  /** Scène « La formule » : nombres entiers, assez petits pour que la boîte reste lisible. Le but est hors de portée sans coin. */
  formula: { min: 1, max: 4, cornerMax: 3, goal: 10 },
  /** Sous cette aire, la scène « Zéro » dit « Tout près ! ». */
  almostFlat: 1,
  /** Sous cette aire, on dessine Dédé aplati. */
  flat: 0.04,
  twins: { spread: 1.2, margin: 1.1, reach: 4.4 },
  glideSeconds: 0.6,
} as const;
