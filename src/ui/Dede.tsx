const INK = "var(--ink)";

/** Le visage de Dédé, dans un carré de 1 sur 1 avec y vers le haut. Le « 1 » rend le retournement visible. */
export function Face() {
  return (
    <>
      {[0.27, 0.57].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy=".6" rx=".105" ry=".135" fill="#fff" stroke={INK} strokeWidth=".035" />
          <circle cx={x + 0.03} cy=".59" r=".052" fill={INK} />
        </g>
      ))}
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M.27 .37Q.43 .21 .6 .37" strokeWidth=".05" />
        <path d="M.77 .8L.88 .9V.56" strokeWidth=".06" />
      </g>
    </>
  );
}

export function DedePortrait() {
  return (
    <svg viewBox="0 0 1 1" aria-hidden="true">
      <g transform="matrix(1 0 0 -1 0 1)">
        <rect width="1" height="1" rx=".08" fill="var(--sun)" stroke={INK} strokeWidth=".06" />
        <Face />
      </g>
    </svg>
  );
}
