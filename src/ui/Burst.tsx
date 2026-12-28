import { animate } from "motion";
import { useEffect, useRef } from "react";

const COLORS = ["--coral", "--turq", "--sun", "--lav", "--live"];
const COUNT = 34;
const GOLDEN_ANGLE = 2.4;

/** Confettis d'une réussite. Décoratifs : absents en mode calme. */
export function Burst() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const runs = Array.from(box.current!.children, (bit, i) => {
      const angle = i * GOLDEN_ANGLE;
      const reach = 110 + ((i * 97) % 260);
      const [x, y] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
      return animate(
        bit,
        { x: [0, x, x * 1.1], y: [0, y, y + 90], rotate: [0, reach * 2, reach * 3], scale: [0, 1.2, 0.4], opacity: [1, 1, 0] },
        { duration: 1.1 + (i % 7) * 0.09, ease: "easeOut" },
      );
    });
    return () => runs.forEach((run) => run.stop());
  }, []);
  return (
    <div className="burst" ref={box} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => <i key={i} className="bit" style={{ background: `var(${COLORS[i % COLORS.length]!})` }} />)}
    </div>
  );
}
