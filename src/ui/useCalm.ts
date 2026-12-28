import { useEffect, useState } from "react";

const KEY = "determinant.calm";

function initial(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "1";
  } catch {
    // Stockage bloqué : on suit le système.
  }
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Mode calme (R-08) : suit le système, sauf si le joueur a choisi. */
export function useCalm() {
  const [calm, setCalm] = useState(initial);
  useEffect(() => {
    document.documentElement.classList.toggle("calm", calm);
  }, [calm]);
  const toggle = () => {
    try {
      localStorage.setItem(KEY, calm ? "0" : "1");
    } catch {
      // Le choix vaut alors pour cette visite seulement.
    }
    setCalm(!calm);
  };
  return [calm, toggle] as const;
}
