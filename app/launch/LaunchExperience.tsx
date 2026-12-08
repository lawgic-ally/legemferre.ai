"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const scenes = [
  { label: "A WORLD MOVING", title: "Intelligence is already crossing borders.", copy: "Systems learn, decide, and act across a network no single rulebook can contain." },
  { label: "A QUESTION OF CHOICE", title: "The future is being shaped in real time.", copy: "We can leave the rules to a race—or build common ground in the open." },
  { label: "A COMMON LANGUAGE", title: "Make principles clear enough to use.", copy: "Legal and technical experts work together on standards people can inspect, challenge, and improve." },
  { label: "THE COMMONS", title: "Legem Ferre. Carry the law forward.", copy: "Explore the standards. Join the debate. Help turn shared principles into practice." },
];

export default function LaunchExperience() {
  const router = useRouter();
  const [scene, setScene] = useState(0);
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {\n      if (Math.abs(event.deltaY) > 4) setScene((current) => Math.max(0, Math.min(current + (event.deltaY > 0 ? 1 : -1), scenes.length - 1)));\n    };\n    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === " ") setScene((current) => Math.min(current + 1, scenes.length - 1));
      if (event.key === "ArrowUp") setScene((current) => Math.max(current - 1, 0));
      if (event.key === "Escape") router.push("/auth");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);
  return (
    <main className="launch-experience">
      <div className="launch-sky" aria-hidden="true"><div className="launch-grid" /><div className="launch-glow" /><div className="launch-ring launch-ring-a" /><div className="launch-ring launch-ring-b" /><div className="launch-core"><span>LF</span></div><div className="launch-particles">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ ["--i" as string]: i } as React.CSSProperties} />)}</div></div>
      <header className="launch-top"><Link href="/" className="launch-wordmark"><span className="launch-logo">LF</span> LEGEM <em>FERRE</em></Link><Link href="/auth" className="launch-skip">Skip intro <span>↗</span></Link></header>
      <div className="launch-progress" aria-label={`Scene ${scene + 1} of ${scenes.length}`}>{scenes.map((item, i) => <button key={item.label} aria-label={`Go to scene ${i + 1}`} aria-current={scene === i ? "step" : undefined} onClick={() => setScene(i)} />)}</div>
      <section className="launch-copy" key={scene}>
        <div className="launch-kicker"><span /> {scenes[scene].label}</div>
        <h1>{scenes[scene].title}</h1>
        <p>{scenes[scene].copy}</p>
        <div className="launch-controls">
          {scene < scenes.length - 1 ? <button className="launch-next" onClick={() => setScene(scene + 1)}>Continue <span>↓</span></button> : <Link className="launch-next" href="/auth">Enter the commons <span>→</span></Link>}
          <span className="launch-hint">SCROLL OR USE ↑ ↓</span>
        </div>
      </section>
      <div className="launch-coordinate">LEGEM FERRE / OPEN STANDARDS COMMONS / 001</div>
      <div className="launch-side-note">A SHARED FRAMEWORK<br />FOR HUMAN AND MACHINE</div>
    </main>
  );
}
