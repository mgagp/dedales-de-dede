import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/engine/config";
import { det, type Matrix } from "../../src/engine/matrix";
import { canNudge, INITIAL, reduce, shown, snap, type State } from "../../src/engine/state";
import { isSolved, STEPS, type StepId } from "../../src/engine/steps";

const at = (id: StepId): State => {
  const index = STEPS.findIndex((s) => s.id === id);
  return reduce(reduce(INITIAL, { type: "open", index }), { type: "glide", matrix: STEPS[index]!.start });
};
const place = (s: State, matrix: Matrix) => reduce(s, { type: "move", change: matrix });
const settle = (s: State) => reduce(s, { type: "settle" });

describe("défis", () => {
  it.each<[StepId, Matrix]>([
    ["machine", { a: 3, b: 0, c: 0, d: 2 }],
    ["area", { a: 2, b: 0, c: 0, d: 3 }],
    ["shear", { a: 3, b: 1, c: 0, d: 2 }],
    ["zero", { a: 2, b: 4, c: 1, d: 2 }],
    ["flip", { a: 2, b: 1, c: 0, d: -1 }],
    ["tilt", { a: 3, b: 1, c: 1, d: 2 }],
    ["numbers", { a: 4, b: 2, c: 1, d: 3 }],
  ])("R-05 : %s se réussit au relâchement, pas avant", (id, solution) => {
    const moved = place(at(id), solution);
    expect(moved.solved).toBe(false);
    expect(settle(moved).solved).toBe(true);
  });

  it("R-05 : aucune étape n'est réussie dès son ouverture", () => {
    for (const step of STEPS) {
      expect(isSolved(step, step.start, INITIAL.placed)).toBe(false);
      expect(settle(at(step.id)).solved).toBe(false);
    }
  });

  it.each<[StepId, Matrix, string | null]>([
    ["machine", { a: 3, b: 0, c: 0, d: 1 }, "coralDone"],
    ["machine", { a: 1, b: 0, c: 0, d: 2 }, "turquoiseDone"],
    ["machine", { a: 2, b: 0, c: 0, d: 1 }, null],
    ["area", { a: 3, b: 0, c: 0, d: 2 }, "sameRectangle"],
    ["area", { a: 2, b: 0, c: 0, d: 2 }, "areaLow"],
    ["area", { a: 4, b: 0, c: 0, d: 2 }, "areaHigh"],
    ["shear", { a: 2, b: 0, c: 0, d: 3 }, "stillSquare"],
    ["shear", { a: 0, b: 2, c: 3, d: 0 }, "flippedEarly"],
    ["shear", { a: 2, b: 1, c: 0, d: 2 }, "areaLost"],
    ["zero", { a: 0, b: 1, c: 0, d: 2 }, "arrowGone"],
    ["zero", { a: 1, b: 0, c: 0, d: 1 }, "almostFlat"],
    ["flip", { a: 1, b: 1, c: 1, d: 1 }, "onZero"],
    ["flip", { a: 1, b: 0, c: 0, d: 1 }, "stillFront"],
    ["flip", { a: 0, b: 1, c: 1, d: 0 }, "nowBack"],
    ["numbers", { a: 2, b: 1, c: 1, d: 2 }, "resultLow"],
    ["numbers", { a: 4, b: 1, c: 1, d: 4 }, "resultHigh"],
    ["numbers", { a: 4, b: 0, c: 1, d: 3 }, "resultHigh"],
  ])("R-04 : %s explique ce qu'il manque (%o)", (id, matrix, hint) => {
    const step = STEPS.find((s) => s.id === id)!;
    expect(isSolved(step, matrix, INITIAL.placed)).toBe(false);
    expect(step.hint(matrix)).toBe(hint);
  });

  it("R-11 : chaque partie du défi se coche à part", () => {
    const ticks = (id: StepId, m: Matrix) => STEPS.find((s) => s.id === id)!.tasks.map((t) => t.isDone(m, INITIAL.placed));
    expect(ticks("machine", { a: 3, b: 0, c: 0, d: 1 })).toEqual([true, false]);
    expect(ticks("shear", { a: 3, b: 0, c: 0, d: 2 })).toEqual([true, false]);
    expect(ticks("zero", { a: 0, b: 1, c: 0, d: 2 })).toEqual([true, false]);
    expect(ticks("flip", { a: 1, b: 1, c: 1, d: 1 })).toEqual([false, false]);
    expect(ticks("flip", { a: 0, b: 1, c: 1, d: 0 })).toEqual([true, false]);
  });

  it("R-12 : l'accueil garde l'étape en cours", () => {
    const s = place(at("zero"), { a: 1, b: 0, c: 0, d: 1 });
    expect(reduce(reduce(s, { type: "home" }), { type: "resume" })).toEqual(s);
  });

  it("R-20 : tourner ne change jamais l'aire, et finit sur un quart de tour exact", () => {
    const s = at("turn");
    for (const angle of [0.3, 1, 2, -2.5]) expect(det(reduce(s, { type: "turn", angle }).matrix)).toBeCloseTo(6);
    const released = settle(reduce(s, { type: "turn", angle: 1.4 }));
    expect(released.matrix).toEqual({ a: 0, b: -2, c: 3, d: 0 });
    expect(released.solved).toBe(true);
    const wrong = settle(reduce(s, { type: "turn", angle: -1.4 }));
    expect(wrong.matrix).toEqual({ a: 0, b: 2, c: -3, d: 0 });
    expect(wrong.solved).toBe(false);
  });

  it("R-05 : le casse-tête se réussit quand les deux triangles sont rangés", () => {
    const one = settle(reduce(at("pieces"), { type: "place", piece: "coral" }));
    expect(one.solved).toBe(false);
    expect(settle(reduce(one, { type: "place", piece: "turquoise" })).solved).toBe(true);
  });

  it("R-16 : dans la boîte, un nombre qui empêcherait le dessin est refusé", () => {
    const s = at("numbers");
    expect(canNudge(s, { a: 1 })).toBe(true);
    const low = place(s, { a: 1, b: 1, c: 1, d: 2 });
    expect(canNudge(low, { b: 1 })).toBe(false);
    expect(reduce(low, { type: "nudge", steps: { b: 1 } }).matrix).toEqual(low.matrix);
    expect(canNudge(place(s, { a: 3, b: 0, c: 1, d: 2 }), { b: -1 })).toBe(false);
  });

  it("R-17 : dans « L'aire », Dédé reste droit et à l'endroit", () => {
    expect(place(at("area"), { a: 2, b: 1, c: -1, d: 0 }).matrix).toEqual({ a: 2, b: 0, c: 0, d: 1 });
    expect(canNudge(at("area"), { b: 1 })).toBe(false);
    expect(canNudge(at("shear"), { b: 1 })).toBe(true);
  });

  it("R-17 : le même 6 relie les scènes, puis pencher les deux flèches le fait tomber à 5", () => {
    const start = (id: StepId) => STEPS.find((s) => s.id === id)!.start;
    expect(["turn", "area", "shear", "zero", "tilt", "pieces"].map((id) => det(start(id as StepId)))).toEqual([6, 6, 6, 6, 6, 5]);
    expect(det(STEPS[0]!.target!)).toBe(CONFIG.areaGoal);
    expect(start("tilt")).toEqual(start("shear"));
    // Une seule flèche penchée ne change rien.
    expect(det({ ...start("tilt"), c: 1 })).toBe(6);
  });

  it("R-05 : le curseur « Avant » ne valide rien", () => {
    const before = reduce(place(at("area"), { a: 4, b: 0, c: 0, d: 2 }), { type: "scrub", time: 0.4 });
    expect(settle(before).solved).toBe(false);
    expect(shown(before).a).toBeCloseTo(2.2);
  });

  it("R-04 : les étoiles A et B suivent la matrice, même si on continue de jouer", () => {
    const solved = settle(place(at("zero"), { a: 2, b: 4, c: 1, d: 2 }));
    expect(solved.twins).not.toBeNull();
    const moved = place(solved, { a: 2, b: 0, c: 1, d: 2 });
    expect(moved.twins).toBeNull();
    expect(moved.solved).toBe(true);
    expect(settle(place(moved, { a: 1, b: 3, c: 1, d: 3 })).twins).not.toBeNull();
  });

  it("R-19 : tous les nombres montrés au départ ou demandés sont entiers", () => {
    for (const { start, target = start } of STEPS) {
      for (const m of [start, target]) expect(Object.values(m).every(Number.isInteger)).toBe(true);
    }
  });

  it("R-01, R-19 : les flèches se posent sur les entiers et restent dans le plan", () => {
    expect([snap(1.3), snap(9), snap(-9)]).toEqual([1, 4, -4]);
    expect(Object.is(snap(-0.1), 0)).toBe(true);
  });

  it("R-02 : un clic pendant le glissement d'arrivée compte pour un pas entier", () => {
    const arriving = reduce(at("flip"), { type: "glide", matrix: { a: 1.4, b: -0.3, c: 0.6, d: 1.9 } });
    const nudged = reduce(arriving, { type: "nudge", steps: { d: -1 } });
    expect(nudged.matrix).toEqual({ a: 2, b: 1, c: 0, d: 0 });
    expect(reduce(nudged, { type: "glide", matrix: arriving.matrix })).toBe(nudged);
  });

  it("R-06 : « Passer » mène de la première étape à la fin", () => {
    let s = at("machine");
    for (let i = 0; i < STEPS.length; i++) s = reduce(s, { type: "next" });
    expect(s.screen).toBe("end");
  });
});
