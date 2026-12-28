import { useEffect, useRef } from "react";
import { fr } from "../content/fr";
import { DedePortrait } from "./Dede";
import { Rich } from "./Rich";

type MotionProps = { calm: boolean; onToggleCalm: () => void };

function MotionToggle({ calm, onToggleCalm }: MotionProps) {
  return <button className="link" onClick={onToggleCalm}>{calm ? fr.motionOff : fr.motionOn}</button>;
}

export function Home({ onStart, ...motion }: MotionProps & { onStart: () => void }) {
  const t = fr.home;
  return (
    <main className="screen">
      <div className="portal"><i /><DedePortrait /></div>
      <h1 className="title">{t.title} <small>{t.subtitle}</small></h1>
      <p className="lead"><Rich text={t.lead} /></p>
      <button className="btn" onClick={onStart}>{t.start}</button>
      <MotionToggle {...motion} />
      <p className="soft">{t.note}</p>
    </main>
  );
}

export function End({ onAgain, onHome, ...motion }: MotionProps & { onAgain: () => void; onHome: () => void }) {
  const t = fr.end;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <main className="screen">
      <p className="lead">{t.lead}</p>
      <h1 className="reveal" tabIndex={-1} ref={heading}>{t.name}</h1>
      <ul className="recap">{t.recap.map(([name, text]) => <li key={name}><b>{name}</b>{text}</li>)}</ul>
      <p className="lead wide">{t.beyond}</p>
      <h2>{t.soon}</h2>
      <ul className="next">{t.next.map(([name, text]) => <li key={name}><b>{name}</b><span>{text}</span></li>)}</ul>
      <button className="btn" onClick={onAgain}>{t.again}</button>
      <button className="link" onClick={onHome}>{fr.goHome}</button>
      <MotionToggle {...motion} />
    </main>
  );
}
