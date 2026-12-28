/** Tous les réglages de jouabilité vivent ici. */
export const CONFIG = {
  /** Les flèches se posent sur les demis, entre −limit et +limit. */
  limit: 4,
  snap: 0.5,
  /** Aire à atteindre dans les deux défis de la scène « L'aire ». */
  areaGoal: 6,
  signedGoal: -2,
  /** Sous cette aire, la scène « Zéro » dit « Tout près ! ». */
  almostFlat: 1.5,
  /** Sous cette aire, on dessine Dédé aplati. */
  flat: 0.04,
  twins: { spread: 1.2, margin: 1.1, reach: 4.4 },
  glideSeconds: 0.6,
} as const;
