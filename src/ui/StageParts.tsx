import type { Dispatch } from "react";
import { fr } from "../content/fr";
import type { Action, State } from "../engine/state";
import { STEPS } from "../engine/steps";
import { Burst } from "./Burst";

type ScrubberProps = { state: State; dispatch: Dispatch<Action>; caption: string; from: string; to: string; label: string };

/** Curseur posé sous la scène, comme la barre de lecture d'une vidéo. */
export function Scrubber({ state, dispatch, caption, from, to, label }: ScrubberProps) {
  const settle = () => dispatch({ type: "settle" });
  return (
    <label className="morph">
      <span className="caption">{caption}</span>
      <span>{from}</span>
      <input
        type="range" min="0" max="1" step="0.01" value={state.time} aria-label={label}
        onChange={(e) => dispatch({ type: "scrub", time: Number(e.target.value) })}
        onPointerUp={settle} onKeyUp={settle}
      />
      <span>{to}</span>
    </label>
  );
}

export function Celebration({ state, calm }: { state: State; calm: boolean }) {
  if (!state.solved) return null;
  return (
    <>
      <div className="stamp go" aria-hidden="true">{fr.steps[STEPS[state.index]!.id].stamp}</div>
      {!calm && <Burst />}
    </>
  );
}
