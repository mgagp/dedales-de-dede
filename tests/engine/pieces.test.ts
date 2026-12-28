import { describe, expect, it } from "vitest";
import { det, type Matrix, type Point } from "../../src/engine/matrix";
import { fitsBox, pieces } from "../../src/engine/pieces";

/** Point strictement à l'intérieur d'un polygone convexe, quel que soit son sens. */
const inside = (points: readonly Point[], [x, y]: Point) => {
  const sides = points.map(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length]!;
    return (bx - ax) * (y - ay) - (by - ay) * (x - ax);
  });
  return sides.every((s) => s > 1e-9) || sides.every((s) => s < -1e-9);
};

const matrices: Matrix[] = [];
for (let a = 1; a <= 4; a++) for (let b = 0; b <= 3; b++) for (let c = 0; c <= 3; c++) for (let d = 1; d <= 4; d++) {
  if (fitsBox({ a, b, c, d })) matrices.push({ a, b, c, d });
}

/** Un point par petite case, décalé pour ne tomber sur aucun bord : les nombres sont entiers. */
const STEP = 0.1;
function* samples(m: Matrix): Generator<Point> {
  for (let x = 0.0371; x < m.a + m.b; x += STEP) for (let y = 0.0633; y < m.c + m.d; y += STEP) yield [x, y];
}

describe("R-16 : la preuve par découpage", () => {
  it("R-16 : avant, la place libre est exactement Dédé", () => {
    for (const m of matrices) {
      const dede: Point[] = [[0, 0], [m.a, m.c], [m.a + m.b, m.c + m.d], [m.b, m.d]];
      const wrong = [...samples(m)].filter((p) => pieces(m).filter((q) => inside(q.points, p)).length + Number(inside(dede, p)) !== 1);
      expect(wrong, JSON.stringify(m)).toEqual([]);
    }
  });

  it("R-16 : après, c'est exactement le rectangle a × d moins le coin b × c", () => {
    for (const m of matrices) {
      const tidy = pieces(m).map(({ points, slot }) => points.map(([x, y]): Point => [x + (slot?.by[0] ?? 0), y + (slot?.by[1] ?? 0)]));
      const isFree = ([x, y]: Point) => x < m.a && y > m.c && !(x < m.b && y > m.d);
      const wrong = [...samples(m)].filter((p) => tidy.filter((q) => inside(q, p)).length + Number(isFree(p)) !== 1);
      expect(wrong, JSON.stringify(m)).toEqual([]);
      expect(m.a * m.d - m.b * m.c).toBe(det(m));
    }
  });
});
