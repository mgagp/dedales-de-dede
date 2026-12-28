import { useEffect, useRef, useState, type Dispatch, type PointerEvent } from "react";
import { fr } from "../content/fr";
import { CONFIG } from "../engine/config";
import { det, type Entry } from "../engine/matrix";
import { canNudge, shown, type Action, type State } from "../engine/state";
import { isSolved, SCENE_COUNT, STEPS } from "../engine/steps";
import { formatNumber } from "./format";
import { Rich } from "./Rich";
import { BeforeAfter, DedeSheet } from "./Sheet";
import { BoxStage } from "./BoxStage";
import { Equation } from "./Equation";
import { Stage } from "./Stage";

type Props = { state: State; dispatch: Dispatch<Action>; calm: boolean; onToggleCalm: () => void; onHome: () => void };

export function Game({ state, dispatch, calm, onToggleCalm, onHome }: Props) {
  const step = STEPS[state.index]!;
  const text = fr.steps[step.id];
  /** Le nombre que le joueur vise : la scène montre dans quel sens il agit. */
  const [active, setActive] = useState<Entry | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), [state.index]);

  return (
    <main className="game">
      <header className="bar">
        <button className="link home" onClick={onHome}><span aria-hidden="true">←</span> {fr.goHome}</button>
        <div className="dots" role="img" aria-label={fr.progress(step.scene + 1, SCENE_COUNT)}>
          {Array.from({ length: SCENE_COUNT }, (_, i) => <i key={i} className={i < step.scene ? "done" : i === step.scene ? "on" : ""} />)}
        </div>
        <button className="icon" onClick={onToggleCalm} aria-label={calm ? fr.motionPlay : fr.motionStop} title={calm ? fr.motionPlay : fr.motionStop}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={calm ? "M8 5v14l11-7z" : "M7 5h4v14H7zM13 5h4v14h-4z"} /></svg>
        </button>
        <button className="link" onClick={() => dispatch({ type: "next" })}>{fr.skip}</button>
      </header>
      {step.kind === "plane"
        ? <Stage state={state} dispatch={dispatch} calm={calm} active={active} />
        : <BoxStage key={step.id} state={state} dispatch={dispatch} calm={calm} />}
      <section className="side">
        <h2 tabIndex={-1} ref={title}>{text.title}</h2>
        {!state.solved && step.introducesDede && <DedeSheet />}
        {!state.solved && <p><Rich text={text.intro} /></p>}
        <Card state={state} onNext={() => dispatch({ type: "next" })} />
        {step.meter !== "none" && <Tiles value={det(shown(state))} />}
        {step.kind === "numbers" && <Equation matrix={state.matrix} live />}
        <MatrixTable state={state} dispatch={dispatch} onActive={setActive} />
        <details key={step.id}>
          <summary>{text.more.question}</summary>
          {text.more.answer.map((p) => <p key={p}><Rich text={p} /></p>)}
        </details>
        <button className="link restart" onClick={() => dispatch({ type: "open", index: state.index })}>{fr.restart}</button>
      </section>
    </main>
  );
}

function Card({ state, onNext }: { state: State; onNext: () => void }) {
  const step = STEPS[state.index]!;
  const text = fr.steps[step.id];
  const hint = state.touched && state.time === 1 && !isSolved(step, state.matrix, state.placed) ? step.hint(state.matrix) : null;
  return (
    <div className={`card${state.solved ? " win" : ""}`} aria-live="polite">
      {!state.solved && <p className="goal">{text.goal}</p>}
      {(step.tasks.length > 1 || state.solved) && (
        <ul className="tasks">
          {step.tasks.map(({ id, isDone }) => {
            const done = state.solved || isDone(state.matrix, state.placed);
            return <li key={id} className={done ? "done" : ""}><i aria-hidden="true">{done ? "✓" : ""}</i>{fr.tasks[id]}<span className="sr"> : {done ? fr.taskDone : fr.taskTodo}</span></li>;
          })}
        </ul>
      )}
      {state.solved ? (
        <>
          {step.introducesDede && <BeforeAfter matrix={step.target!} />}
          {step.kind === "pieces" && <Equation matrix={state.matrix} />}
          {text.win.map((p) => <p key={p}><Rich text={p} /></p>)}
          <button className="btn" onClick={onNext}>{fr.next}</button>
        </>
      ) : (
        hint && <p>{fr.hints[hint](formatNumber(det(state.matrix)))}</p>
      )}
    </div>
  );
}

const MIN_TILES = 6;
const MAX_TILES = 12;

/** L'aire en carreaux qui se remplissent, y compris les fractions. */
function Tiles({ value }: { value: number }) {
  const area = Math.abs(value) < CONFIG.flat ? 0 : Math.abs(value);
  const count = Math.max(MIN_TILES, Math.min(MAX_TILES, Math.ceil(area - 1e-6)));
  const fill = value < 0 ? "var(--lav)" : "var(--sun)";
  return (
    <div className="tiles" role="img" aria-label={fr.tiles(formatNumber(area))}>
      {Array.from({ length: count }, (_, i) => {
        const percent = Math.max(0, Math.min(1, area - i)) * 100;
        return <i key={i} style={{ background: `linear-gradient(to right, ${fill} ${percent}%, var(--track) ${percent}%)` }} />;
      })}
      {area > MAX_TILES && <b>+ {formatNumber(area - MAX_TILES)}</b>}
    </div>
  );
}

const ENTRIES: readonly Entry[] = ["a", "b", "c", "d"];

/** Les boutons portent le sens du mouvement plutôt que − et + : on voit tout de suite quel axe ils touchent. */
const ARROW_SIGNS: Record<Entry, readonly [string, string]> = { a: ["←", "→"], b: ["←", "→"], c: ["↓", "↑"], d: ["↓", "↑"] };

function MatrixTable({ state, dispatch, onActive }: Pick<Props, "state" | "dispatch"> & { onActive: (entry: Entry | null) => void }) {
  const nudge = (entry: Entry, steps: number) => {
    dispatch({ type: "nudge", steps: { [entry]: steps } });
    dispatch({ type: "settle" });
  };
  const { kind } = STEPS[state.index]!;
  const button = (entry: Entry, side: 0 | 1) => {
    const steps = side ? 1 : -1;
    // `aria-disabled` plutôt que `disabled` : le bouton garde le focus au clavier.
    return (
      <button aria-label={fr.nudges[entry][side]} aria-disabled={!canNudge(state, { [entry]: steps })} onClick={() => nudge(entry, steps)}>
        {ARROW_SIGNS[entry][side]}
      </button>
    );
  };
  return (
    <div className="matrix" role="group" aria-label={fr.matrix}>
      <b className="c1">{fr.arrows[0]}</b>
      <b className="c2">{fr.arrows[1]}</b>
      {ENTRIES.map((entry) => (
        <div
          className="cell" key={entry}
          onPointerEnter={() => onActive(entry)} onPointerLeave={(e: PointerEvent) => { if (e.pointerType === "mouse") onActive(null); }}
          onFocus={() => onActive(entry)} onBlur={() => onActive(null)}
        >
          {kind === "pieces" ? <span /> : button(entry, 0)}
          <output className={entry === "a" || entry === "c" ? "c1" : "c2"}>{kind !== "plane" && <small>{entry} = </small>}{formatNumber(state.matrix[entry])}</output>
          {kind !== "pieces" && button(entry, 1)}
        </div>
      ))}
    </div>
  );
}
