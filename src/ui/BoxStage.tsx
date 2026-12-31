import { useRef, useState, type Dispatch, type PointerEvent } from "react";
import { fr } from "../content/fr";
import { CONFIG } from "../engine/config";
import { det, type Matrix, type Point } from "../engine/matrix";
import { pieces, type PieceId } from "../engine/pieces";
import type { Action, State } from "../engine/state";
import { STEPS } from "../engine/steps";
import { Face } from "./Dede";
import { formatNumber } from "./format";
import { Celebration, Scrubber } from "./StageParts";

/* Comme dans Stage : y monte dans les maths, descend dans le SVG. */
const poly = (points: readonly Point[]) => points.map(([x, y]) => `${x},${-y}`).join(" ");
const shift = ([x, y]: Point) => ({ transform: `translate(${x}px, ${-y}px)` });

const FILL = { coral: "var(--coral)", turquoise: "var(--turq)", corner: "url(#hatch)" } as const;
const MARGIN = 1.1;
/** Un triangle lâché à moins de cette distance de sa case s'y range ; un simple toucher aussi. */
const REACH = 0.9;
const TAP = 0.12;
const BEND = 0.3;

type Props = { state: State; dispatch: Dispatch<Action>; calm: boolean };

export function BoxStage({ state, dispatch, calm }: Props) {
  const { kind } = STEPS[state.index]!;
  const m = state.matrix;
  const svg = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<{ id: PieceId; from: Point; by: Point } | null>(null);

  const puzzle = kind === "pieces";
  const [width, height] = [m.a + m.b, m.c + m.d];
  // Étape des nombres : cadre fixe, pour que les tailles se comparent d'un essai à l'autre.
  const size = (puzzle ? Math.max(width, height) : CONFIG.formula.max + CONFIG.formula.cornerMax) + 2 * MARGIN;
  const [left, bottom] = [width / 2 - size / 2, height / 2 - size / 2];
  const all = pieces(m);
  const untouched = puzzle ? !drag && !state.placed.coral && !state.placed.turquoise : state.time === 0;
  const tidy = puzzle ? state.placed.coral && state.placed.turquoise : state.time === 1;

  /** Un triangle à la fois : celui qu'on tient, sinon le prochain à ranger. */
  const guided = puzzle ? (drag?.id ?? all.find(({ slot }) => slot && !state.placed[slot.id])?.slot?.id) : undefined;

  const at = (e: PointerEvent): Point => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return [p.x, -p.y];
  };
  const place = (piece: PieceId) => {
    dispatch({ type: "place", piece });
    dispatch({ type: "settle" });
  };
  const drop = (slot: Point) => {
    if (!drag) return;
    const [x, y] = drag.by;
    if (Math.hypot(x, y) < TAP || Math.hypot(x - slot[0], y - slot[1]) < REACH) place(drag.id);
    setDrag(null);
  };

  return (
    <section className={`stage box${state.touched ? "" : " inviting"}`} aria-label={fr.box}>
      <svg ref={svg} viewBox={`${left} ${-(bottom + size)} ${size} ${size}`}>
        <defs>
          <pattern id="hatch" width=".25" height=".25" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width=".25" height=".25" fill="#d8cdf5" /><path d="M0 0V.25" stroke="#9c89cf" strokeWidth=".12" />
          </pattern>
        </defs>
        <rect x="0" y={-height} width={width} height={height} fill="var(--sun)" />
        {untouched && <g transform={`matrix(${m.a} ${-m.c} ${m.b} ${-m.d} 0 0)`}><Face plain /></g>}
        {tidy && <TidyFace matrix={m} />}
        <path className="cells ns" d={gridOf(width, height)} />
        {puzzle && all.map(({ slot, points }) => slot?.id === guided && slot && (
          <polygon key={slot.id} className="slot ns" points={poly(points)} style={shift(slot.by)} />
        ))}
        {all.map(({ color, points, slot }, i) => {
          const shape = <polygon className="piece ns" points={poly(points)} fill={FILL[color]} />;
          if (!slot) return <g key={i}>{shape}</g>;
          if (!puzzle) return <g key={i} style={shift([slot.by[0] * state.time, slot.by[1] * state.time])}>{shape}</g>;
          if (state.placed[slot.id]) return <g key={i} className="sliding" style={shift(slot.by)}>{shape}</g>;
          const dragging = drag?.id === slot.id;
          return (
            <g
              key={i} className={`loose${dragging ? "" : " sliding"}${slot.id === guided ? " guided" : ""}`} style={shift(dragging ? drag.by : [0, 0])}
              role="button" tabIndex={0} aria-label={fr.pieces[slot.id]}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id: slot.id, from: at(e), by: [0, 0] }); }}
              onPointerMove={(e) => { if (dragging) { const [x, y] = at(e); setDrag({ ...drag, by: [x - drag.from[0], y - drag.from[1]] }); } }}
              onPointerUp={() => drop(slot.by)} onPointerCancel={() => setDrag(null)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); place(slot.id); } }}
            >
              {shape}
            </g>
          );
        })}
        {tidy && <Subtraction matrix={m} />}
        {!drag && all.map(({ points, slot }) => slot?.id === guided && slot && <Guide key={slot.id} from={center(points)} by={slot.by} />)}
        <rect className="frame ns" x="0" y={-height} width={width} height={height} />
        <Sizes matrix={m} />
      </svg>
      {puzzle && (
        <div className="meter">
          <span>{fr.yellow}</span>
          <strong className="big" data-testid="jaune">{formatNumber(det(m))}</strong>
        </div>
      )}
      {!puzzle && <Scrubber state={state} dispatch={dispatch} caption={fr.tidy.caption} from={fr.tidy.from} to={fr.tidy.to} label={fr.tidy.label} />}
      <Celebration state={state} calm={calm} />
    </section>
  );
}

const center = (points: readonly Point[]): Point =>
  [0, 1].map((k) => points.reduce((sum, p) => sum + p[k]!, 0) / points.length) as unknown as Point;

/** Flèche courbée, du triangle à sa case. */
function Guide({ from: [x, y], by: [dx, dy] }: { from: Point; by: Point }) {
  const [ex, ey] = [x + dx, y + dy];
  // Le milieu est poussé de côté, vers la gauche du trajet : c'est ce qui courbe la flèche.
  const [cx, cy] = [x + dx / 2 - dy * BEND, y + dy / 2 + dx * BEND];
  const angle = (Math.atan2(-(ey - cy), ex - cx) * 180) / Math.PI;
  const line = `M${x} ${-y}Q${cx} ${-cy} ${ex} ${-ey}`;
  const head = { d: "M-.3-.26L.12 0L-.3 .26", transform: `translate(${ex} ${-ey}) rotate(${angle})` };
  return (
    <g className="guide" aria-hidden="true">
      {[["var(--ink)", ".3"], ["var(--cream)", ".14"]].map(([stroke, width]) => (
        <g key={width} stroke={stroke} strokeWidth={width}><path d={line} /><path {...head} /></g>
      ))}
      <circle cx={x} cy={-y} r=".15" fill="var(--cream)" stroke="var(--ink)" strokeWidth=".08" />
    </g>
  );
}

/** Le rectangle a × d bien visible, et le coin b × c qu'on lui enlève. */
function Subtraction({ matrix: { a, b, c, d } }: { matrix: Matrix }) {
  return (
    <>
      <rect className="whole ns" x="0" y={-(c + d)} width={a} height={d} />
      {b * c > 0 && <text className="size" x={b / 2} y={-(d + c / 2) + 0.24} fill="var(--cream)">{formatNumber(-b * c)}</text>}
    </>
  );
}

function gridOf(width: number, height: number): string {
  let d = "";
  for (let x = 1; x < width; x++) d += `M${x} 0V${-height}`;
  for (let y = 1; y < height; y++) d += `M0 ${-y}H${width}`;
  return d;
}

/** Les quatre nombres le long de la boîte, dans la couleur de leur flèche. */
function Sizes({ matrix: { a, b, c, d } }: { matrix: Matrix }) {
  const label = (name: string, value: number, x: number, y: number, color: string) =>
    value > 0 && <text key={name} className="size" x={x} y={-y} fill={color}>{formatNumber(value)}</text>;
  return (
    <>
      <path className="ns" d={`M0 .14H${a}M-.14 0V${-c}`} stroke="var(--coral)" strokeWidth="6" />
      <path className="ns" d={`M${a} .14H${a + b}M-.14 ${-c}V${-(c + d)}`} stroke="var(--turq)" strokeWidth="6" />
      {label("a", a, a / 2, -0.72, "var(--coral)")}
      {label("b", b, a + b / 2, -0.72, "var(--turq)")}
      {label("c", c, -0.55, c / 2 - 0.2, "var(--coral)")}
      {label("d", d, -0.55, c + d / 2 - 0.2, "var(--turq)")}
    </>
  );
}

/** Dédé se loge dans le plus grand carré libre de la place qui reste, s'il y en a un assez grand. */
function TidyFace({ matrix: { a, b, c, d } }: { matrix: Matrix }) {
  const beside = Math.min(a - b, d);
  const below = Math.min(a, d - c);
  const side = Math.min(Math.max(beside, below), 2);
  if (side < 1) return null;
  const [x, y] = beside >= below ? [a - side, c] : [(a - side) / 2, c];
  return <g transform={`translate(${x} ${-y}) scale(${side} ${-side})`}><Face plain /></g>;
}
