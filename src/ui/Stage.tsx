import { useRef, type Dispatch, type KeyboardEvent, type PointerEvent } from "react";
import { fr } from "../content/fr";
import { CONFIG } from "../engine/config";
import { angleOf, apply, det, IDENTITY, isCountable, type Entry, type Matrix, type Point } from "../engine/matrix";
import { QUARTER, settled, shown, type Action, type State } from "../engine/state";
import { STEPS } from "../engine/steps";
import { Celebration, Scrubber } from "./StageParts";
import { Cells, Face } from "./Dede";
import { formatNumber } from "./format";

/* Le SVG a y vers le bas, les maths ont y vers le haut : la conversion se fait ici seulement. */
const at = ([x, y]: Point) => `${x.toFixed(3)} ${(-y).toFixed(3)}`;
const move = (p: Point) => `translate(${at(p)})`;

function gridPath(m: Matrix, n: number): string {
  let d = "";
  for (let k = -n; k <= n; k++) {
    d += `M${at(apply(m, [k, -n]))}L${at(apply(m, [k, n]))}M${at(apply(m, [-n, k]))}L${at(apply(m, [n, k]))}`;
  }
  return d;
}
const GHOST = gridPath(IDENTITY, 14);

const starPoints = (r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const q = i % 2 ? r * 0.48 : r;
    const angle = (i * Math.PI) / 5;
    return `${(Math.sin(angle) * q).toFixed(3)},${(-Math.cos(angle) * q).toFixed(3)}`;
  }).join(" ");
const TARGET_STAR = starPoints(0.55);
const TWIN_STAR = starPoints(0.34);

const COLORS = ["var(--coral)", "var(--turq)"] as const;
const change = (arrow: number, [x, y]: Point): Partial<Matrix> => (arrow === 0 ? { a: x, c: y } : { b: x, d: y });
const tips = (m: Matrix): [Point, Point] => [[m.a, m.c], [m.b, m.d]];

const KEYS: Record<string, Point> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

type Props = { state: State; dispatch: Dispatch<Action>; calm: boolean; active: Entry | null };

export function Stage({ state, dispatch, calm, active }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const step = STEPS[state.index]!;
  const m = shown(state);
  const value = det(m);
  const flat = Math.abs(value) < CONFIG.flat;
  const flipped = value < 0 && !flat;
  const shape = `M0 0L${at([m.a, m.c])}L${at([m.a + m.b, m.c + m.d])}L${at([m.b, m.d])}Z`;

  const countable = isCountable(m);

  const drag = (arrow: number, e: PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    if (step.turns) return dispatch({ type: "turn", angle: Math.atan2(-p.y, p.x) - arrow * QUARTER });
    dispatch({ type: "move", change: change(arrow, [p.x, -p.y]) });
  };
  const press = (arrow: number, e: KeyboardEvent) => {
    const direction = KEYS[e.key];
    if (!direction) return;
    e.preventDefault();
    if (step.turns) {
      const side = direction[0] < 0 || direction[1] > 0 ? 1 : -1;
      return dispatch({ type: "turn", angle: angleOf(settled(state)) + side * QUARTER });
    }
    dispatch({ type: "nudge", steps: change(arrow, direction) });
  };
  const settle = () => dispatch({ type: "settle" });

  return (
    <section className={`stage${state.touched ? "" : " inviting"}${step.meter === "none" ? "" : " counting"}`} aria-label={fr.stage}>
      <svg ref={svg} viewBox="-5 -5 10 10">
        <circle className="ring ns" r="4.55" />
        <path className="grid ns" d={gridPath(m, 12)} />
        <path className="axes ns" d="M-40 0H40M0-40V40" />
        {countable && <path className="ghost ns" d={GHOST} />}
        <path className="body ns" d={shape} style={{ fill: flipped ? "var(--lav)" : "var(--sun)" }} />
        {/* Sur un rectangle, on compte ses propres carreaux ; sinon, ceux du plan, par transparence. */}
        {countable ? <Cells matrix={m} /> : <path className="ghost ns" d={GHOST} />}
        {/* Le navigateur ne dessine rien avec une matrice de déterminant nul : Dédé écrasé est dessiné à part. */}
        {flat ? <Squashed shape={shape} middle={[(m.a + m.b) / 2, (m.c + m.d) / 2]} /> : <g transform={`matrix(${m.a} ${-m.c} ${m.b} ${-m.d} 0 0)`}><Face /></g>}
        <path className="unit ns" d={step.versus ? `M0 0H${step.start.a}V${-step.start.d}H0Z` : "M0 0H1V-1H0Z"} />
        {step.target && !state.solved && tips(step.target).map((p, i) => (
          <g key={i} transform={move(p)}><polygon className="target ns" points={TARGET_STAR} fill={step.tasks[i]!.isDone(state.matrix, state.placed) ? "var(--live)" : COLORS[i]} /></g>
        ))}
        {state.twins?.map((p, i) => (
          <g key={i} transform={move(apply(m, p))}>
            <polygon points={TWIN_STAR} fill="var(--cream)" stroke="var(--ink)" strokeWidth=".07" />
            <text className="twin" y={i ? 0.95 : -0.6}>{"AB"[i]}</text>
          </g>
        ))}
        {tips(m).map((p, i) => (
          <g key={i} strokeLinecap="round">
            <path className="ns" d={`M0 0L${at(p)}`} stroke="var(--ink)" strokeWidth="13" />
            <path className="ns" d={`M0 0L${at(p)}`} stroke={COLORS[i]} strokeWidth="7" />
          </g>
        ))}
        {tips(m).map((p, i) => (
          <g
            key={i} className="handle" transform={move(p)} tabIndex={0} role="application" aria-label={fr.arrowHelp(fr.arrows[i]!)}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => drag(i, e)} onLostPointerCapture={settle}
            onKeyDown={(e) => press(i, e)} onKeyUp={(e) => { if (KEYS[e.key]) settle(); }}
          >
            <circle r=".8" fill="transparent" />
            <circle className="halo ns" r=".45" />
            <circle className="knob ns" r=".27" fill={COLORS[i]} />
            <path d="M0-.17L.11 .11L0 .04L-.11 .11Z" fill="var(--ink)" transform={`rotate(${(Math.atan2(p[0], p[1]) * 180) / Math.PI})`} />
          </g>
        ))}
        {active && !(step.upright && (active === "b" || active === "c")) && <DirectionCue at={tips(m)[active === "a" || active === "c" ? 0 : 1]} vertical={active === "c" || active === "d"} />}
      </svg>

      {step.meter !== "none" && (
        <div className={`meter${flipped ? " neg" : ""}`}>
          <span>{fr.meter[step.meter]}</span>
          <strong className="big" data-testid="aire">{formatNumber(flat ? 0 : step.meter === "signed" ? value : Math.abs(value))}</strong>
        </div>
      )}
      <Scrubber state={state} dispatch={dispatch} caption={fr.replay} from={fr.before} to={fr.after} label={fr.scrub} />
      <Celebration state={state} calm={calm} />
    </section>
  );
}

/** Deux chevrons autour du bout de la flèche : dans quel sens le nombre visé la déplace. */
function DirectionCue({ at: p, vertical }: { at: Point; vertical: boolean }) {
  const d = "M.62-.2L.84 0L.62 .2M-.62-.2L-.84 0L-.62 .2";
  return (
    <g className="cue" transform={`${move(p)}${vertical ? " rotate(90)" : ""}`}>
      <path d={d} stroke="var(--ink)" strokeWidth=".26" />
      <path d={d} stroke="var(--cream)" strokeWidth=".12" />
    </g>
  );
}

function Squashed({ shape, middle }: { shape: string; middle: Point }) {
  const line = { d: shape, fill: "none", strokeLinejoin: "round", strokeLinecap: "round", className: "ns" } as const;
  return (
    <>
      <path {...line} stroke="var(--ink)" strokeWidth="22" />
      <path {...line} stroke="var(--sun)" strokeWidth="13" />
      <g transform={move(middle)} stroke="var(--ink)" strokeWidth=".09" strokeLinecap="round">
        <circle cx="-.28" cy="-.42" r=".25" fill="#fff" />
        <circle cx=".28" cy="-.42" r=".25" fill="#fff" />
        <path d="M-.38-.52L-.18-.32M-.18-.52L-.38-.32M.38-.52L.18-.32M.18-.52L.38-.32" />
      </g>
    </>
  );
}
