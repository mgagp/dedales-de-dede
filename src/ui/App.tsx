import { animate } from "motion";
import { useEffect, useLayoutEffect, useReducer } from "react";
import { CONFIG } from "../engine/config";
import { lerp } from "../engine/matrix";
import { INITIAL, reduce, type State } from "../engine/state";
import { STEPS } from "../engine/steps";
import { End, Home } from "./Screens";
import { Game } from "./Game";
import { useCalm } from "./useCalm";

/** `?etape=1` à `9` ouvre directement une étape, pour la revue et les tests. */
function initialState(state: State): State {
  const step = Number(new URLSearchParams(location.search).get("etape"));
  return STEPS[step - 1] ? reduce(state, { type: "open", index: step - 1 }) : state;
}

/** Marque l'entrée d'historique créée en quittant l'accueil. */
const PLAYING = "playing";

export function App() {
  const [state, dispatch] = useReducer(reduce, INITIAL, initialState);
  const [calm, toggleCalm] = useCalm();

  // Le bouton « Précédent » du navigateur ramène à l'accueil, et « Suivant » reprend la partie.
  useEffect(() => {
    history.replaceState(null, "");
    const onPop = (e: PopStateEvent) => dispatch({ type: e.state === PLAYING ? "resume" : "home" });
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);
  const enter = () => {
    history.pushState(PLAYING, "");
    open(0);
  };
  const goHome = () => (history.state === PLAYING ? history.back() : dispatch({ type: "home" }));

  const open = (index: number) => dispatch({ type: "open", index });
  const { screen, index, touched, matrix } = state;
  const { start } = STEPS[index]!;

  // Tant que le joueur n'a rien touché, la matrice glisse vers celle de départ de l'étape.
  const arriving = screen === "game" && !touched && matrix !== start;
  // Avant l'affichage : en mode calme, les flèches ne se montrent jamais à leur ancienne place.
  useLayoutEffect(() => {
    if (!arriving) return;
    if (calm) return dispatch({ type: "glide", matrix: start });
    const from = matrix;
    const glide = animate(0, 1, {
      duration: CONFIG.glideSeconds,
      ease: "easeOut",
      onUpdate: (t) => dispatch({ type: "glide", matrix: lerp(from, start, t) }),
    });
    return () => glide.stop();
    // `matrix` change à chaque image du glissement : seule sa valeur de départ compte.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arriving, start, calm]);

  // Accolades voulues : certains navigateurs renvoient une promesse, que React prendrait pour un nettoyage.
  useEffect(() => {
    scrollTo(0, 0);
  }, [screen, index]);

  if (screen === "home") return <Home onStart={enter} calm={calm} onToggleCalm={toggleCalm} />;
  if (screen === "end") return <End onAgain={() => open(0)} onHome={goHome} calm={calm} onToggleCalm={toggleCalm} />;
  return <Game state={state} dispatch={dispatch} calm={calm} onToggleCalm={toggleCalm} onHome={goHome} />;
}
