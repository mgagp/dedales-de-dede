import { CONFIG } from "./config";
import { IDENTITY, lerp, twins, type Matrix, type Point } from "./matrix";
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
  | { type: "scrub"; time: number }
  | { type: "place"; piece: PieceId }
  /** Le joueur relâche : c'est le seul moment où un défi se valide (R-05). */
  | { type: "settle" };

export const INITIAL: State = { screen: "home", index: 0, matrix: IDENTITY, time: 1, touched: false, placed: { coral: false, turquoise: false }, solved: false, twins: null };

const clamp = (x: number, low: number, high: number) => Math.max(low, Math.min(high, x));
/** `+ 0` évite le zéro négatif. */
export const snap = (x: number) => clamp(Math.round(x / CONFIG.snap) * CONFIG.snap, -CONFIG.limit, CONFIG.limit) + 0;

/** La matrice affichée, selon la position du curseur. */
export const shown = (s: State) => lerp(IDENTITY, s.matrix, s.time);

/** Un geste pendant le glissement d'arrivée part de la matrice d'arrivée, pas d'une position intermédiaire. */
const settled = (s: State) => (s.touched ? s.matrix : STEPS[s.index]!.start);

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
      const by = STEPS[s.index]!.kind === "plane" ? CONFIG.snap : CONFIG.formula.snap;
      return reduce(s, { type: "move", change: { a: m.a + a * by, b: m.b + b * by, c: m.c + c * by, d: m.d + d * by } });
    }
    case "move": {
      const m = { ...settled(s), ...action.change };
      const wanted = { a: snap(m.a), b: snap(m.b), c: snap(m.c), d: snap(m.d) };
      const matrix = STEPS[s.index]!.allows?.(wanted) === false ? settled(s) : wanted;
      return { ...s, matrix, time: 1, touched: true, twins: null };
    }
    case "scrub":
      return { ...s, time: clamp(action.time, 0, 1) };
    case "place":
      return { ...s, placed: { ...s.placed, [action.piece]: true }, touched: true };
    case "settle": {
      const step = STEPS[s.index]!;
      if (!s.touched || s.time !== 1 || !isSolved(step, s.matrix, s.placed)) return s;
      const { spread, margin, reach } = CONFIG.twins;
      return { ...s, solved: true, twins: step.showTwins ? twins(s.matrix, spread, margin, reach) : null };
    }
  }
}
