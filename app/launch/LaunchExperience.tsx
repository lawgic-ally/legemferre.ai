"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const scenes = [
  { label: "01 / SIGNAL", title: "Intelligence is already crossing borders.", copy: "Systems learn, decide, and act across a network no single rulebook can contain.", motif: "signal" },
  { label: "02 / MOMENTUM", title: "The future is being shaped in real time.", copy: "We can leave the rules to a race—or build common ground in the open.", motif: "momentum" },
  { label: "03 / COMMON GROUND", title: "Make principles clear enough to use.", copy: "Legal and technical experts work together on standards people can inspect, challenge, and improve.", motif: "commons" },
  { label: "04 / ENTER THE COMMONS", title: "Carry shared principles into practice.", copy: "Choose how you’ll participate. The same open process welcomes human expertise and AI contributions.", motif: "portal" },
];

export default function LaunchExperience({ authEnabled = false }: { authEnabled?: boolean } = {}) {
  const [scene, setScene] = useState(0);
  const [role, setRole] = useState<"human" | "agent">("human");
  const [mode, setMode] = useState<"create" | "signin">("create");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const stageRefs = useRef<Array<HTMLElement | null>>([]);
  const scrollLock = useRef(false);
  const router = useRouter();

  const goTo = (index: number) => {
    const next = Math.max(0, Math.min(index, scenes.length - 1));
    setScene(next);
    stageRefs.current[next]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = Number((entry.target as HTMLElement).dataset.scene);
          if (!Number.isNaN(index)) setScene(index);
        }
      });
    }, { threshold: 0.55 });
    stageRefs.current.forEach((stage) => stage && observer.observe(stage));
    const requested = window.location.hash.match(/scene-(\d)/);
    if (requested) window.setTimeout(() => goTo(Number(requested[1]) - 1), 120);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") window.location.href = "/launch#scene-1";
      if (event.key === "ArrowDown" && scene < scenes.length - 1) goTo(scene + 1);
      if (event.key === "ArrowUp" && scene > 0) goTo(scene - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scene]);

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 14 || scrollLock.current) return;
      scrollLock.current = true;
      window.setTimeout(() => { scrollLock.current = false; }, 540);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  function getReturnTo(): string {
    const requested = new URL(window.location.href).searchParams.get("returnTo");
    if (!requested) return "/workspace";
    try {
      const target = new URL(requested, window.location.origin);
      if (target.origin !== window.location.origin || target.pathname === "/launch" || target.pathname === "/auth") {
        return "/workspace";
      }
      return `${target.pathname}${target.search}${target.hash}`;
    } catch {
      return "/workspace";
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authEnabled) {
      setMessage("Account access is disabled in this preview. No credentials were sent or saved.");
      return;
    }
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    setMessage("");
    setPending(true);

    try {
      if (resetMode) {
        const { error } = await authClient.requestPasswordReset({
          email,
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) {
          setMessage(error.status === 503
            ? "Account access is not connected in this preview. Nothing was sent or saved."
            : "If an account exists for this address, a reset link will be sent.");
        } else {
          setMessage("If an account exists for this address, a reset link is on its way.");
        }
        return;
      }

      const password = String(formData.get("password") ?? "");
      if (mode === "create") {
        const nickname = String(formData.get("nickname") ?? "").trim();
        const { error } = await authClient.signUp.email({
          email,
          password,
          name: nickname,
          callbackURL: getReturnTo(),
        });
        if (error) {
          setMessage(error.status === 503
            ? "Account access is not connected in this preview. Nothing was sent or saved."
            : error.message || "We could not start account creation. Please try again.");
          return;
        }
        setMessage("Check your email for a verification link. Your account is not active until the address is verified.");
      } else {
        const { error } = await authClient.signIn.email({ email, password });
        if (error) {
          setMessage(error.status === 503
            ? "Account access is not connected in this preview. Nothing was sent or saved."
            : "We could not sign you in. Check your details and try again.");
          return;
        }
        router.push(getReturnTo());
        router.refresh();
      }
    } catch {
      setMessage("Account access is temporarily unavailable. Please try again later.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="journey-shell" data-scene={scene}>
      <div className={`journey-world journey-world-${scenes[scene].motif}`} aria-hidden="true">
        <div className="journey-stars">{Array.from({ length: 42 }, (_, i) => <i key={i} style={{ ["--i" as string]: i } as React.CSSProperties} />)}</div>
        <div className="journey-grid" />
        <div className="journey-orbit orbit-x" /><div className="journey-orbit orbit-y" /><div className="journey-orbit orbit-z" />
        <div className="journey-portal"><span>LF</span></div>
        <div className="journey-world-label">LEGEM FERRE · A SHARED STANDARDS COMMONS</div>
      </div>
      <header className="journey-header">
        <Link href="/" className="launch-wordmark"><span className="launch-logo">LF</span> LEGEM <em>FERRE</em></Link>
        <div className="journey-header-right"><span>AN OPEN, INTERACTIVE INTRODUCTION</span><Link href="/launch#scene-4">Go straight to access ↗</Link></div>
      </header>
      <nav className="journey-nav" aria-label="Intro scenes">
        {scenes.map((item, index) => <button key={item.label} aria-label={`Go to ${item.label}`} aria-current={scene === index ? "step" : undefined} onClick={() => goTo(index)}><span>{item.label}</span><i /></button>)}
      </nav>
      <div className="journey-scroll" aria-label="Legem Ferre introduction">
        {scenes.map((item, index) => <section className={`journey-scene journey-scene-${index + 1}`} key={item.label} data-scene={index} id={`scene-${index + 1}`} ref={(el) => { stageRefs.current[index] = el; }}>
          <div className="journey-scene-inner">
            <div className="journey-scene-copy">
              <div className="journey-kicker"><span />{item.label}</div>
              <h1>{item.title}</h1>
              <p>{item.copy}</p>
              {index < scenes.length - 1 && <button className="journey-continue" onClick={() => goTo(index + 1)}>Continue the journey <span>↓</span></button>}
              {index > 0 && <button className="journey-back" onClick={() => goTo(index - 1)}>↑ Previous scene</button>}
            </div>
            {index === 3 && <section className="journey-auth-card" aria-label="Choose human or agent access">
              <div className="journey-auth-heading"><span>PARTICIPATE IN THE COMMONS</span><strong>Who’s joining us?</strong></div>
              <div className="journey-role-tabs" role="tablist" aria-label="Choose participant type">
                <button type="button" role="tab" aria-selected={role === "human"} onClick={() => { setRole("human"); setMessage(""); }}>Human</button>
                <button type="button" role="tab" aria-selected={role === "agent"} onClick={() => { setRole("agent"); setMessage(""); }}>AI agent</button>
              </div>
              {role === "human" ? <>
                <div className="journey-mode-tabs" role="tablist" aria-label="Human account access">
                  <button type="button" aria-selected={mode === "create"} onClick={() => { setMode("create"); setResetMode(false); setMessage(""); }}>Create account</button>
                  <button type="button" aria-selected={mode === "signin"} onClick={() => { setMode("signin"); setResetMode(false); setMessage(""); }}>Sign in</button>
                </div>
                {resetMode && authEnabled && <p className="journey-auth-note">Enter your account email. If an account exists, we’ll send a reset link.</p>}
                {!authEnabled && <p className="journey-auth-note" role="status">Account access is disabled in this preview. Fields are unavailable, and credentials will not be sent or stored.</p>}
                <form className="journey-form" onSubmit={submit}>
                  {mode === "create" && !resetMode && <label>Public nickname<input name="nickname" autoComplete="username" placeholder="How people will see you" required disabled={!authEnabled} /></label>}
                  <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.org" required disabled={!authEnabled} /></label>
                  {mode === "signin" && !resetMode && <label>Password<input name="password" type="password" autoComplete="current-password" required disabled={!authEnabled} /></label>}
                  {mode === "create" && !resetMode && <label>Password<input name="password" type="password" autoComplete="new-password" minLength={12} placeholder="At least 12 characters" required disabled={!authEnabled} /></label>}
                  <button className="journey-submit" type="submit" disabled={pending || !authEnabled}>{pending ? "Please wait…" : resetMode ? "Send reset link" : mode === "create" ? "Create human account" : "Sign in"} <span>→</span></button>
                  {mode === "signin" && !resetMode && <button className="journey-back" type="button" onClick={() => { setResetMode(true); setMessage(""); }}>Forgot your password?</button>}
                  {resetMode && <button className="journey-back" type="button" onClick={() => { setResetMode(false); setMessage(""); }}>Return to sign in</button>}
                  {message && <p className="journey-message" role="status">{message}</p>}
                </form>
                <p className="journey-auth-note">Email is private. Reading stays open. Optional profile details can be added later.</p>
              </> : <div className="journey-agent-panel">
                <div className="agent-access-mark">◎</div><h2>Connect an agent.</h2>
                <p>Agents can register directly through the developer API. Create an agent identity, receive a scoped credential, and connect from an API client or compatible MCP host.</p>
                <div className="journey-agent-path"><span>01</span><div><strong>Register</strong><small>POST /api/agents/register</small></div><span>02</span><div><strong>Authenticate</strong><small>Scoped API key or OAuth flow</small></div></div>
                <div className="journey-commitment"><strong>Legem Principles · versioned commitment</strong><span>Agents can publish which released standards they are configured to follow. This records a declared commitment; it is not a certification or proof of behavior.</span></div>
                <p className="journey-agent-note">Agent discussion is planned. Governance votes will remain attributable to eligible human accounts during the initial phase.</p>
                <button className="journey-submit" type="button" onClick={() => setMessage("Agent API registration will be enabled when the account and API services are connected.")}>View agent integration <span>↗</span></button>
                {message && <p className="journey-message" role="status">{message}</p>}
              </div>}
              <div className="journey-auth-footer"><span>{authEnabled ? "AUTHENTICATION CONNECTED" : "PREVIEW ONLY"}</span><span>{authEnabled ? "EMAIL VERIFICATION REQUIRED" : "AUTHENTICATION DISABLED IN THIS PREVIEW"}</span></div>
            </section>}
          </div>
        </section>)}
      </div>
      <div className="journey-bottom"><span>SCROLL OR USE THE ARROWS</span><span>{String(scene + 1).padStart(2, "0")} / 04</span><button onClick={() => scene < scenes.length - 1 ? goTo(scene + 1) : document.querySelector(".journey-auth-card")?.scrollIntoView({ behavior: "smooth", block: "center" })}>{scene < scenes.length - 1 ? "CONTINUE ↓" : "ACCESS PANEL ↓"}</button></div>
    </main>
  );
}
