import { CONFIG } from "./config";
import { fitsBox, type Placed } from "./pieces";
import { det, IDENTITY, isRightAngled, lengths, near, type Matrix } from "./matrix";

export type StepId = "machine" | "area" | "shear" | "zero" | "flip" | "pieces" | "numbers";
export type HintId =
  | "coralDone" | "turquoiseDone" | "flippedEarly" | "areaZero" | "areaLow" | "areaHigh"
  | "stillSquare" | "areaLost" | "arrowGone" | "almostFlat" | "sameLine"
  | "onZero" | "stillFront" | "nowBack"
  | "resultLow" | "resultHigh";

export type TaskId =
  | "coralOnStar" | "turquoiseOnStar" | "areaSix" | "noRightAngle"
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

const MACHINE_TARGET: Matrix = { a: 2, b: -1, c: 1, d: 2 };
/** Même aire que la première scène : 5. */
const FORMULA_START: Matrix = { a: 3, b: 1, c: 1, d: 2 };
const coralOn = (m: Matrix, t: Matrix) => near(m.a, t.a) && near(m.c, t.c);
const turquoiseOn = (m: Matrix, t: Matrix) => near(m.b, t.b) && near(m.d, t.d);

const AREA_SIX: Task = { id: "areaSix", isDone: (m) => near(det(m), CONFIG.areaGoal) };

export const isSolved = (step: Step, m: Matrix, placed: Placed) => step.tasks.every((task) => task.isDone(m, placed));

export const STEPS: readonly Step[] = [
  {
    id: "machine", scene: 0, kind: "plane", start: IDENTITY, target: MACHINE_TARGET, meter: "none", introducesDede: true,
    tasks: [
      { id: "coralOnStar", isDone: (m) => coralOn(m, MACHINE_TARGET) },
      { id: "turquoiseOnStar", isDone: (m) => turquoiseOn(m, MACHINE_TARGET) },
    ],
    hint: (m) => (coralOn(m, MACHINE_TARGET) ? "coralDone" : turquoiseOn(m, MACHINE_TARGET) ? "turquoiseDone" : null),
  },
  {
    id: "area", scene: 1, kind: "plane", start: IDENTITY, meter: "area",
    tasks: [AREA_SIX],
    hint: (m) => {
      const area = det(m);
      if (near(area, 0)) return "areaZero";
      if (area < 0) return "flippedEarly";
      return area < CONFIG.areaGoal ? "areaLow" : "areaHigh";
    },
  },
  {
    id: "shear", scene: 1, kind: "plane", start: { a: 3, b: 0, c: 0, d: 2 }, meter: "area",
    tasks: [AREA_SIX, { id: "noRightAngle", isDone: (m) => !isRightAngled(m) }],
    hint: (m) => {
      const area = det(m);
      if (near(area, CONFIG.areaGoal)) return "stillSquare";
      return area < 0 && !near(area, 0) ? "flippedEarly" : "areaLost";
    },
  },
  {
    id: "zero", scene: 2, kind: "plane", start: MACHINE_TARGET, meter: "area", showTwins: true,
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
    id: "flip", scene: 3, kind: "plane", start: { a: 2, b: 0.5, c: 0, d: 1.5 }, meter: "signed",
    tasks: [
      { id: "turnedOver", isDone: (m) => det(m) < 0 && !near(det(m), 0) },
      { id: "minusTwo", isDone: (m) => near(det(m), CONFIG.signedGoal) },
    ],
    hint: (m) => (near(det(m), 0) ? "onZero" : det(m) > 0 ? "stillFront" : "nowBack"),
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
