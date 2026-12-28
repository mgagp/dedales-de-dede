import type { Matrix, Point } from "./matrix";

/**
 * Preuve par découpage de « ad − bc », pour des nombres positifs avec b ≤ a et c ≤ d.
 *
 * Dédé tient dans une boîte de (a + b) sur (c + d). Quatre triangles et deux coins l'entourent.
 * En faisant glisser deux triangles, la place qui reste devient un rectangle a × d moins un coin b × c.
 * Rien ne change de taille : cette place a donc toujours l'aire de Dédé.
 */
export type PieceId = "coral" | "turquoise";
export type Placed = Readonly<Record<PieceId, boolean>>;

export type Piece = Readonly<{
  /** `corner` : un coin b × c. Les autres sont des triangles, de la couleur de leur flèche. */
  color: PieceId | "corner";
  points: readonly Point[];
  /** Présent sur les deux triangles à ranger : le glissement jusqu'à leur case. */
  slot?: Readonly<{ id: PieceId; by: Point }>;
}>;

export function pieces({ a, b, c, d }: Matrix): readonly Piece[] {
  const [w, h] = [a + b, c + d];
  return [
    { color: "corner", points: [[a, 0], [w, 0], [w, c], [a, c]] },
    { color: "corner", points: [[0, d], [b, d], [b, h], [0, h]] },
    { color: "coral", points: [[0, 0], [a, 0], [a, c]] },
    { color: "turquoise", points: [[a, c], [w, c], [w, h]] },
    { color: "coral", points: [[b, d], [w, h], [b, h]], slot: { id: "coral", by: [-b, -d] } },
    { color: "turquoise", points: [[0, 0], [b, d], [0, d]], slot: { id: "turquoise", by: [a, c] } },
  ];
}

export const fitsBox = ({ a, b, c, d }: Matrix) => b >= 0 && c >= 0 && b <= a && c <= d;
