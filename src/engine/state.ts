import { CONFIG } from "./config";
import { angleOf, IDENTITY, lerp, rotate, twins, type Matrix, type Point } from "./matrix";
import type { PieceId, Placed } from "./pieces";
import { isSolved, STEPS } from "./steps";

export type Screen = "home" | "game" | "end";
export type State = Readonly<{
  screen: Screen;
  index: number;
  matrix: Matrix;
  /** Position du curseur « Avant → Après », de 0 à 1. */
  time: number;
  touched: boolean;
  /** Triangles déjà rangés, dans l'étape des morceaux. */
  placed: Placed;
  solved: boolean;
  /** Deux points que la matrice confond. Effacés dès que la matrice change. */
  twins: readonly [Point, Point] | null;
}>;

export type Action =
  | { type: "open"; index: number }
  | { type: "next" }
  /** Retour à l'accueil. L'étape en cours est gardée, pour `resume`. */
  | { type: "home" }
  | { type: "resume" }
  /** Mouvement automatique vers la matrice de départ : ce n'est pas un geste du joueur. */
  | { type: "glide"; matrix: Matrix }
  | { type: "move"; change: Partial<Matrix> }
  /** Ajoute des pas à la matrice actuelle (boutons et clavier). */
  | { type: "nudge"; steps: Partial<Matrix> }
  /** Tourne Dédé d'un bloc jusqu'à cet angle, mesuré depuis le départ de l'étape. */
  | { type: "turn"; angle: number }
  | { type: "scrub"; time: number }
  | { type: "place"; piece: PieceId }
  /** Le joueur relâche : c'est le seul moment où un défi se valide (R-05). */
  | { type: "settle" };

export const INITIAL: State = { screen: "home", index: 0, matrix: IDENTITY, time: 1, touched: false, placed: { coral: false, turquoise: false }, solved: false, twins: null };

export const QUARTER = Math.PI / 2;
const clamp = (x: number, low: number, high: number) => Math.max(low, Math.min(high, x));
/** `+ 0` évite le zéro négatif. */
export const snap = (x: number) => clamp(Math.round(x), -CONFIG.limit, CONFIG.limit) + 0;

/** La matrice affichée, selon la position du curseur. */
export const shown = (s: State) => lerp(IDENTITY, s.matrix, s.time);

/** La matrice au repos : pendant le glissement d'arrivée, c'est déjà celle d'arrivée. Les gestes et les nombres affichés partent d'elle. */
export const settled = (s: State) => (s.touched ? s.matrix : STEPS[s.index]!.start);

const open = (s: State, index: number): State => {
  const step = STEPS[index]!;
  // Seul le plan glisse vers sa matrice de départ : la boîte n'a de sens que pour certains nombres.
  return { ...INITIAL, screen: "game", index, matrix: step.kind === "plane" ? s.matrix : step.start };
};

/** Vrai si ce pas changerait un nombre : sinon, son bouton est inactif. */
export const canNudge = (s: State, steps: Partial<Matrix>) => {
  const next = reduce(s, { type: "nudge", steps }).matrix;
  const now = settled(s);
  return (["a", "b", "c", "d"] as const).some((k) => next[k] !== now[k]);
};

export function reduce(s: State, action: Action): State {
  switch (action.type) {
    case "open":
      return open(s, action.index);
    case "next":
      return s.index + 1 < STEPS.length ? open(s, s.index + 1) : { ...s, screen: "end" };
    case "home":
      return { ...s, screen: "home" };
    case "resume":
      return { ...s, screen: "game" };
    case "glide":
      // Une dernière image d'animation peut arriver après le premier geste : le geste gagne.
      return s.touched ? s : { ...s, matrix: action.matrix };
    case "nudge": {
      const { a = 0, b = 0, c = 0, d = 0 } = action.steps;
      const m = settled(s);
      return reduce(s, { type: "move", change: { a: m.a + a, b: m.b + b, c: m.c + c, d: m.d + d } });
    }
    case "move": {
      const m = { ...settled(s), ...action.change };
      const wanted = { a: snap(m.a), b: snap(m.b), c: snap(m.c), d: snap(m.d) };
      const step = STEPS[s.index]!;
      const straight = { a: Math.max(1, wanted.a), b: 0, c: 0, d: Math.max(1, wanted.d) };
      const matrix = step.upright ? straight : step.allows?.(wanted) === false ? settled(s) : wanted;
      return { ...s, matrix, time: 1, touched: true, twins: null };
    }
    case "turn":
      return { ...s, matrix: rotate(STEPS[s.index]!.start, action.angle), time: 1, touched: true };
    case "scrub":
      return { ...s, time: clamp(action.time, 0, 1) };
    case "place":
      return { ...s, placed: { ...s.placed, [action.piece]: true }, touched: true };
    case "settle": {
      const step = STEPS[s.index]!;
      if (!s.touched || s.time !== 1) return s;
      // Une rotation finit toujours sur un quart de tour : les nombres y sont entiers (R-19).
      if (step.turns) s = { ...s, matrix: rotate(step.start, Math.round(angleOf(s.matrix) / QUARTER) * QUARTER) };
      if (!isSolved(step, s.matrix, s.placed)) return s;
      const { spread, margin, reach } = CONFIG.twins;
      return { ...s, solved: true, twins: step.showTwins ? twins(s.matrix, spread, margin, reach) : null };
    }
  }
}
