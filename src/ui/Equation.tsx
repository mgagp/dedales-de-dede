import { fr } from "../content/fr";
import { det, type Matrix } from "../engine/matrix";
import { formatNumber } from "./format";

/** Largeur × hauteur face à l'aire réelle : les deux se séparent quand Dédé penche des deux côtés. */
export function Versus({ matrix: m }: { matrix: Matrix }) {
  const t = fr.versus;
  const [product, real] = [m.a * m.d, Math.abs(det(m))].map(formatNumber);
  return (
    <div className={`equation versus${product === real ? "" : " differ"}`} role="group" aria-label={fr.equation.label}>
      <span className="term"><span><b className="n1">{formatNumber(m.a)}</b> × <b className="n2">{formatNumber(m.d)}</b> = {product}</span><small>{t.product}</small></span>
      <strong>{product === real ? t.same : t.different}</strong>
      <span className="term"><span data-testid="reelle">{real}</span><small>{t.real}</small></span>
    </div>
  );
}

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
