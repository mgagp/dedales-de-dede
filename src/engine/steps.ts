import { CONFIG } from "./config";
import { fitsBox, type Placed } from "./pieces";
import { det, IDENTITY, isRightAngled, lengths, near, type Matrix } from "./matrix";

export type StepId = "machine" | "turn" | "area" | "shear" | "zero" | "flip" | "tilt" | "pieces" | "numbers";
export type HintId =
  | "coralDone" | "turquoiseDone" | "flippedEarly" | "turning" | "areaLow" | "areaHigh" | "sameRectangle"
  | "stillSquare" | "areaLost" | "arrowGone" | "almostFlat" | "sameLine"
  | "onZero" | "stillFront" | "nowBack"
  | "resultLow" | "resultHigh";

export type TaskId =
  | "coralOnStar" | "turquoiseOnStar" | "areaSix" | "otherRectangle" | "noRightAngle"
  | "areaZero" | "twoArrows" | "turnedOver" | "minusTwo"
  | "coralPlaced" | "turquoisePlaced" | "resultTen";
/** Une partie du défi, cochée en direct. Le défi est réussi quand toutes le sont. */
export type Task = Readonly<{ id: TaskId; isDone: (m: Matrix, placed: Placed) => boolean }>;

export type Step = Readonly<{
  id: StepId;
  /** Scène à laquelle l'étape appartient (la première est 0), pour la progression affichée. */
  scene: number;
  /** `plane` : le plan à déformer. `pieces` : la boîte à ranger. `numbers` : la boîte qui suit les nombres. */
  kind: "plane" | "pieces" | "numbers";
  start: Matrix;
  /** Dédé reste un rectangle bien droit, à l'endroit : pencher et retourner sont gardés pour les scènes suivantes. */
  upright?: boolean;
  /** Dédé est rigide : ses deux flèches tournent ensemble, par quarts de tour. */
  turns?: boolean;
  /** Comparer « largeur × hauteur » à l'aire réelle, avec le contour de départ en repère. */
  versus?: boolean;
  /** Règle propre à l'étape pour les nombres. Un geste qui la brise est ignoré. */
  allows?: (m: Matrix) => boolean;
  /** Où chaque flèche doit arriver, quand le défi le montre. */
  target?: Matrix;
  /** Ce que montre le compteur. */
  meter: "none" | "area" | "signed";
  /** Présenter Dédé au départ, et le comparer avant et après à la réussite. */
  introducesDede?: boolean;
  /** Après la réussite, montrer deux points que la matrice confond. */
  showTwins?: boolean;
  tasks: readonly Task[];
  hint: (m: Matrix) => HintId | null;
}>;

/** Le rectangle de 6 carreaux qu'on suit tout au long du parcours. */
const RECTANGLE: Matrix = { a: 3, b: 0, c: 0, d: 2 };
/** Le même, un quart de tour plus loin. */
const TURNED: Matrix = { a: 0, b: -2, c: 3, d: 0 };
/** Encore 6 d'aire, mais de travers. */
const SLANTED: Matrix = { a: 2, b: -2, c: 1, d: 2 };
/** a × d donne encore 6, mais l'aire tombe à 5 : il manque un carreau, celui de b × c. */
const FORMULA_START: Matrix = { a: 3, b: 1, c: 1, d: 2 };
const coralOn = (m: Matrix, t: Matrix) => near(m.a, t.a) && near(m.c, t.c);
const turquoiseOn = (m: Matrix, t: Matrix) => near(m.b, t.b) && near(m.d, t.d);
/** Défi « chaque flèche sur son étoile ». */
const reach = (target: Matrix): Pick<Step, "target" | "tasks" | "hint"> => ({
  target,
  tasks: [
    { id: "coralOnStar", isDone: (m) => coralOn(m, target) },
    { id: "turquoiseOnStar", isDone: (m) => turquoiseOn(m, target) },
  ],
  hint: (m) => (coralOn(m, target) ? "coralDone" : turquoiseOn(m, target) ? "turquoiseDone" : null),
});

const AREA_SIX: Task = { id: "areaSix", isDone: (m) => near(det(m), CONFIG.areaGoal) };

export const isSolved = (step: Step, m: Matrix, placed: Placed) => step.tasks.every((task) => task.isDone(m, placed));

export const STEPS: readonly Step[] = [
  {
    id: "machine", scene: 0, kind: "plane", start: IDENTITY, meter: "area", upright: true, introducesDede: true, ...reach(RECTANGLE),
  },
  {
    id: "turn", scene: 0, kind: "plane", start: RECTANGLE, meter: "area", turns: true, ...reach(TURNED), hint: () => "turning",
  },
  {
    id: "area", scene: 1, kind: "plane", start: RECTANGLE, meter: "area", upright: true,
    tasks: [AREA_SIX, { id: "otherRectangle", isDone: (m) => !near(m.a, RECTANGLE.a) }],
    hint: (m) => (near(det(m), CONFIG.areaGoal) ? "sameRectangle" : det(m) < CONFIG.areaGoal ? "areaLow" : "areaHigh"),
  },
  {
    id: "shear", scene: 1, kind: "plane", start: RECTANGLE, meter: "area",
    tasks: [AREA_SIX, { id: "noRightAngle", isDone: (m) => !isRightAngled(m) }],
    hint: (m) => {
      const area = det(m);
      if (near(area, CONFIG.areaGoal)) return "stillSquare";
      return area < 0 && !near(area, 0) ? "flippedEarly" : "areaLost";
    },
  },
  {
    id: "zero", scene: 2, kind: "plane", start: SLANTED, meter: "area", showTwins: true,
    tasks: [
      { id: "areaZero", isDone: (m) => near(det(m), 0) },
      { id: "twoArrows", isDone: (m) => lengths(m).every((l) => l > 0) },
    ],
    hint: (m) => {
      if (near(det(m), 0)) return "arrowGone";
      return Math.abs(det(m)) <= CONFIG.almostFlat ? "almostFlat" : "sameLine";
    },
  },
  {
    id: "flip", scene: 3, kind: "plane", start: { a: 2, b: 1, c: 0, d: 1 }, meter: "signed",
    tasks: [
      { id: "turnedOver", isDone: (m) => det(m) < 0 && !near(det(m), 0) },
      { id: "minusTwo", isDone: (m) => near(det(m), CONFIG.signedGoal) },
    ],
    hint: (m) => (near(det(m), 0) ? "onZero" : det(m) > 0 ? "stillFront" : "nowBack"),
  },
  {
    id: "tilt", scene: 4, kind: "plane", start: RECTANGLE, meter: "area", versus: true, ...reach(FORMULA_START),
  },
  {
    id: "pieces", scene: 4, kind: "pieces", start: FORMULA_START, meter: "none",
    tasks: [
      { id: "coralPlaced", isDone: (_, placed) => placed.coral },
      { id: "turquoisePlaced", isDone: (_, placed) => placed.turquoise },
    ],
    hint: () => null,
  },
  {
    id: "numbers", scene: 4, kind: "numbers", start: FORMULA_START, meter: "none",
    allows: (m) => {
      const { min, max, cornerMax } = CONFIG.formula;
      return fitsBox(m) && [m.a, m.d].every((x) => x >= min && x <= max) && [m.b, m.c].every((x) => x <= cornerMax);
    },
    tasks: [
      { id: "resultTen", isDone: (m) => near(det(m), CONFIG.formula.goal) },
    ],
    hint: (m) => (det(m) < CONFIG.formula.goal ? "resultLow" : "resultHigh"),
  },
];

export const SCENE_COUNT = 5;
