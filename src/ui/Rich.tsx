/** Espaces insécables : ni ponctuation seule en début de ligne, ni calcul coupé en deux. */
const typeset = (text: string) => text.replace(/ (?=[:;?!»×−=])/g, "\u00a0").replace(/(?<=[«×−=]) /g, "\u00a0");

/** Affiche un texte où `**mots**` est en gras. */
export function Rich({ text }: { text: string }) {
  return typeset(text).split("**").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));
}
