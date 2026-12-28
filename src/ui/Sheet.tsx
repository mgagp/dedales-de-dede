import { fr } from "../content/fr";
import { det, IDENTITY, lengths, type Matrix, type Point } from "../engine/matrix";
import { Face } from "./Dede";
import { formatNumber } from "./format";

const MARGIN = 0.16;

/** Dédé dessiné à l'échelle : `unit` est la taille en pixels d'un côté de 1. Ses côtés ont la couleur des flèches. */
function Figure({ matrix: m, unit }: { matrix: Matrix; unit: number }) {
  const corners: Point[] = [[0, 0], [m.a, m.c], [m.a + m.b, m.c + m.d], [m.b, m.d]];
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => -y);
  const [left, top] = [Math.min(...xs) - MARGIN, Math.min(...ys) - MARGIN];
  const [width, height] = [Math.max(...xs) + MARGIN - left, Math.max(...ys) + MARGIN - top];
  return (
    <svg viewBox={`${left} ${top} ${width} ${height}`} width={width * unit} height={height * unit} aria-hidden="true">
      <polygon points={corners.map(([x, y]) => `${x},${-y}`).join(" ")} fill="var(--sun)" stroke="var(--ink)" strokeWidth=".08" strokeLinejoin="round" />
      <g transform={`matrix(${m.a} ${-m.c} ${m.b} ${-m.d} 0 0)`}><Face /></g>
      <g strokeWidth=".1" strokeLinecap="round">
        <path d={`M0 0L${m.b} ${-m.d}`} stroke="var(--turq)" />
        <path d={`M0 0L${m.a} ${-m.c}`} stroke="var(--coral)" />
      </g>
    </svg>
  );
}

/** Présentation de Dédé : un carré de 1 sur 1, dont les flèches sont les côtés. */
export function DedeSheet() {
  const t = fr.sheet;
  return (
    <div className="sheet">
      <div className="sized">
        <b className="c2">1</b>
        <Figure matrix={IDENTITY} unit={74} />
        <b className="c1">1</b>
      </div>
      <p><strong className="big">{t.name}</strong>{t.size}<br />{t.area("1")}</p>
    </div>
  );
}

/** Dédé avant et après, à la même échelle. */
export function BeforeAfter({ matrix }: { matrix: Matrix }) {
  const t = fr.sheet;
  const [coral, turquoise] = lengths(matrix).map(formatNumber);
  return (
    <div className="compare">
      <figure><Figure matrix={IDENTITY} unit={30} /><figcaption><b>{fr.before}</b>{t.sides("1", "1")}<br />{t.area("1")}</figcaption></figure>
      <span className="big" aria-hidden="true">→</span>
      <figure><Figure matrix={matrix} unit={30} /><figcaption><b>{fr.after}</b>{t.sides(coral!, turquoise!)}<br />{t.area(formatNumber(det(matrix)))}</figcaption></figure>
    </div>
  );
}
