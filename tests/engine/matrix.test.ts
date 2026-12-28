import { describe, expect, it } from "vitest";
import { apply, det, IDENTITY, lerp, twins, type Matrix } from "../../src/engine/matrix";

const shear: Matrix = { a: 3, b: 1, c: 0, d: 2 };

/** Aire signée d'un polygone par la formule du lacet, indépendante de `det`. */
const signedArea = (points: readonly (readonly [number, number])[]) =>
  points.reduce((sum, [x, y], i) => { const [u, v] = points[(i + 1) % points.length]!; return sum + x * v - u * y; }, 0) / 2;

describe("R-09 : calcul", () => {
  it("R-09 : le déterminant est l'aire signée du carré transformé", () => {
    const square = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;
    for (const m of [IDENTITY, shear, { a: 2, b: -1, c: 1, d: 2 }, { a: 0, b: 1, c: 1, d: 0 }, { a: 2, b: 0.5, c: 0, d: -1 }]) {
      expect(signedArea(square.map((p) => apply(m, p)))).toBeCloseTo(det(m));
    }
  });

  it("R-09 : l'aire de n'importe quelle figure est multipliée par le déterminant", () => {
    const figure = [[0, 0], [3, 1], [2, 4], [-1, 2]] as const;
    expect(signedArea(figure.map((p) => apply(shear, p)))).toBeCloseTo(det(shear) * signedArea(figure));
  });

  it("R-03 : le chemin part de l'identité et arrive exactement à la matrice", () => {
    expect(lerp(IDENTITY, shear, 0)).toBe(IDENTITY);
    expect(lerp(IDENTITY, shear, 1)).toBe(shear);
    expect(lerp(IDENTITY, shear, 0.5)).toEqual({ a: 2, b: 0.5, c: 0, d: 1.5 });
  });

  it("R-04 : les étoiles A et B sont séparées avant, confondues après", () => {
    const values = [-4, -2, -0.5, 0, 0.5, 1, 3];
    let count = 0;
    for (const a of values) for (const b of values) for (const c of values) for (const d of values) {
      const m = { a, b, c, d };
      if (det(m) !== 0 || Math.hypot(a, c) === 0 || Math.hypot(b, d) === 0) continue;
      count++;
      const [p, q] = twins(m, 1.2, 1.1, 4.4);
      expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeCloseTo(2.4);
      const [x, y] = [apply(m, p), apply(m, q)];
      expect(x[0]).toBeCloseTo(y[0]);
      expect(x[1]).toBeCloseTo(y[1]);
    }
    expect(count).toBeGreaterThan(50);
  });
});
