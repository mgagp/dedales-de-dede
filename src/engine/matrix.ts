/** Matrice 2 × 2. Colonnes : (a, c) est l'arrivée de la première flèche, (b, d) celle de la deuxième. */
export type Matrix = Readonly<{ a: number; b: number; c: number; d: number }>;
export type Entry = keyof Matrix;
export type Point = readonly [x: number, y: number];

export const IDENTITY: Matrix = { a: 1, b: 0, c: 0, d: 1 };

const EPSILON = 1e-6;
export const near = (x: number, y: number) => Math.abs(x - y) < EPSILON;

export const det = (m: Matrix) => m.a * m.d - m.b * m.c;
export const apply = (m: Matrix, [u, v]: Point): Point => [m.a * u + m.b * v, m.c * u + m.d * v];
export const lengths = (m: Matrix): Point => [Math.hypot(m.a, m.c), Math.hypot(m.b, m.d)];
export const isRightAngled = (m: Matrix) => near(m.a * m.b + m.c * m.d, 0);
/** Les carreaux de 1 sur 1 se comptent-ils ? Oui dès que Dédé est un rectangle, même tourné. */
export const isCountable = (m: Matrix) => isRightAngled(m) && det(m) > 0.5;

/** Angle de la première flèche, en radians. */
export const angleOf = (m: Matrix) => Math.atan2(m.c, m.a);
/** Fait tourner les deux flèches d'un bloc. Aux quarts de tour, le résultat est exact. */
export function rotate(m: Matrix, angle: number): Matrix {
  const exact = (x: number) => (near(x, Math.round(x)) ? Math.round(x) : x);
  const [cos, sin] = [exact(Math.cos(angle)), exact(Math.sin(angle))];
  // `+ 0` évite le zéro négatif.
  return { a: cos * m.a - sin * m.c + 0, b: cos * m.b - sin * m.d + 0, c: sin * m.a + cos * m.c + 0, d: sin * m.b + cos * m.d + 0 };
}

/** Chemin en ligne droite entre deux matrices, avec t de 0 à 1. */
export function lerp(from: Matrix, to: Matrix, t: number): Matrix {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const at = (k: Entry) => from[k] + (to[k] - from[k]) * t;
  return { a: at("a"), b: at("b"), c: at("c"), d: at("d") };
}

/**
 * Pour une matrice de déterminant nul : deux points distincts qu'elle envoie au même endroit,
 * juste après le bout de la plus longue flèche pour rester visibles. Le premier est le plus haut.
 */
export function twins(m: Matrix, spread: number, margin: number, reach: number): readonly [Point, Point] {
  let [u, v] = near(m.a, 0) && near(m.b, 0) ? [m.d, -m.c] : [m.b, -m.a];
  const n = Math.hypot(u, v) / spread * (v < 0 ? -1 : 1);
  u /= n;
  v /= n;
  const [l1, l2] = lengths(m);
  const longest = Math.max(l1, l2);
  const s = Math.min(longest + margin, reach) / longest;
  const [x, y] = l1 >= l2 ? [s, 0] : [0, s];
  return [[x + u, y + v], [x - u, y - v]];
}
