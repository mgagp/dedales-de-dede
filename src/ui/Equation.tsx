import { fr } from "../content/fr";
import { det, type Matrix } from "../engine/matrix";
import { formatNumber } from "./format";

/** Le calcul en chiffres, chaque nombre dans la couleur de sa flèche. `live` : annoncé quand il change. */
export function Equation({ matrix: m, live = false }: { matrix: Matrix; live?: boolean }) {
  const t = fr.equation;
  return (
    <div className="equation" role="group" aria-label={t.label} aria-live={live ? "polite" : undefined}>
      <span className="term"><span><b className="n1">{formatNumber(m.a)}</b> × <b className="n2">{formatNumber(m.d)}</b></span><small>{t.rectangle}</small></span>
      <span>−</span>
      <span className="term corner"><span><b className="n2">{formatNumber(m.b)}</b> × <b className="n1">{formatNumber(m.c)}</b></span><small>{t.corner}</small></span>
      <span>=</span>
      <strong data-testid="resultat">{formatNumber(det(m))}</strong>
    </div>
  );
}
