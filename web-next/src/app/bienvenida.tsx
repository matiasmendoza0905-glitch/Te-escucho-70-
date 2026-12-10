"use client";

/* =====================================================================
   TE ESCUCHO 1.4 · Bienvenida cinematográfica + carrusel de funciones
   - Seis escenas encadenadas con CSS (transform/opacity): aparición,
     identidad, Sam, presentación, saludo y entrada.
   - No bloquea nada: el botón COMENZAR, «Omitir presentación» y la voz
     («comenzar» o cualquier orden) funcionan desde el primer instante.
   - Solo colores de la identidad: #49336D #7655A6 #DCCCF5 #EDE4F8
     #55BDB2 #BCE9E4 #FFF7EE #35313D.
   - Sin temporizadores ni escuchas que sobrevivan al desmontaje.
   ===================================================================== */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export const INTRO_GREETING = "¡Hola! Qué alegría tenerte aquí. Soy Sam y estoy lista para acompañarte.";

const motionReduced = (flag: boolean) =>
  flag || (typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));

/* ---------- Diapositivas ---------- */
interface Slide { key: string; kicker: string; title: string; desc: string; alt: string }
const SLIDES: Slide[] = [
  { key: "cam", kicker: "Conoce tu entorno", title: "Descubre lo que te rodea", desc: "Sam te ayuda a reconocer objetos y comprender tu entorno.", alt: "Ilustración: una cámara que se enciende y escanea." },
  { key: "obj", kicker: "Reconoce objetos", title: "Identifica objetos", desc: "Descubre qué objetos hay a tu alrededor mediante la cámara.", alt: "Ilustración: una taza y una silla marcadas con recuadros." },
  { key: "voz", kicker: "Escucha y conversa", title: "Habla conmigo", desc: "Interactúa con Sam mediante comandos de voz.", alt: "Ilustración: un micrófono con ondas de sonido." },
  { key: "sam", kicker: "Siempre contigo", title: "Estoy aquí para ayudarte", desc: "Una asistente cercana para acompañarte en cada momento.", alt: "Ilustración: Sam flotando junto a una persona." },
];

/** Ilustraciones animadas (CSS + SVG). Solo se animan cuando su diapositiva está activa. */
function Illustration({ k }: { k: string }) {
  if (k === "cam") return (
    <div className="il il-cam" aria-hidden>
      <span className="il-halo" />
      <div className="il-cam-body">
        <span className="il-cam-bump" />
        <span className="il-cam-flash" />
        <span className="il-cam-lens"><i /><b /></span>
        <span className="il-cam-scan" />
      </div>
      <span className="il-spark s1" /><span className="il-spark s2" /><span className="il-spark s3" />
    </div>
  );
  if (k === "obj") return (
    <div className="il il-obj" aria-hidden>
      <svg viewBox="0 0 240 104" className="il-obj-svg">
        {/* taza */}
        <g className="il-cup">
          <path d="M42 50h46v30a12 12 0 0 1-12 12H54a12 12 0 0 1-12-12z" fill="#DCCCF5" stroke="#49336D" strokeWidth="3" />
          <path d="M88 58h6a9 9 0 0 1 0 18h-6" fill="none" stroke="#49336D" strokeWidth="3" />
          <path className="il-steam" d="M56 42c-4-6 4-8 0-14M66 42c-4-6 4-8 0-14M76 42c-4-6 4-8 0-14" fill="none" stroke="#BCE9E4" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* silla */}
        <g className="il-chair">
          <rect x="150" y="22" width="44" height="34" rx="6" fill="#EDE4F8" stroke="#49336D" strokeWidth="3" />
          <rect x="146" y="56" width="52" height="10" rx="4" fill="#DCCCF5" stroke="#49336D" strokeWidth="3" />
          <path d="M152 66v26M192 66v26" stroke="#49336D" strokeWidth="4" strokeLinecap="round" />
        </g>
        <rect className="il-box b1" x="34" y="20" width="76" height="80" rx="10" pathLength={100} />
        <rect className="il-box b2" x="138" y="14" width="68" height="86" rx="10" pathLength={100} />
      </svg>
      <span className="il-tag t1">Taza</span>
      <span className="il-tag t2">Silla</span>
    </div>
  );
  if (k === "voz") return (
    <div className="il il-voz" aria-hidden>
      <span className="il-arc a1" /><span className="il-arc a2" /><span className="il-arc a3" />
      <span className="il-mic"><svg viewBox="0 0 24 24" width="30" height="30"><rect x="8" y="2" width="8" height="13" rx="4" fill="#FFF7EE" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" fill="none" stroke="#FFF7EE" strokeWidth="2.2" strokeLinecap="round" /></svg></span>
      <span className="il-eq">{Array.from({ length: 11 }, (_, i) => <i key={i} style={{ animationDelay: `${-((i * 7) % 10) / 10}s` }} />)}</span>
      <svg className="il-sine" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 20 Q25 4 50 20 T100 20 T150 20 T200 20 T250 20 T300 20 T350 20 T400 20" fill="none" stroke="#55BDB2" strokeWidth="2.5" /></svg>
    </div>
  );
  return (
    <div className="il il-sam" aria-hidden>
      <span className="il-halo" />
      <svg viewBox="0 0 120 120" className="il-person">
        <circle cx="60" cy="34" r="16" fill="#DCCCF5" stroke="#49336D" strokeWidth="3" />
        <path d="M28 110c2-30 14-46 32-46s30 16 32 46" fill="#EDE4F8" stroke="#49336D" strokeWidth="3" />
      </svg>
      <svg viewBox="0 0 200 110" className="il-path"><path d="M30 92 C 70 20, 130 120, 172 30" fill="none" stroke="#BCE9E4" strokeWidth="2.5" strokeDasharray="4 7" strokeLinecap="round" /></svg>
      <span className="il-mini-sam"><b /><s /></span>
      <span className="il-heart">♥</span>
      <span className="il-spark s1" /><span className="il-spark s2" />
    </div>
  );
}

/* ---------- Carrusel ---------- */
export function WelcomeCarousel({ reduce }: { reduce: boolean }) {
  const n = SLIDES.length;
  const [idx, setIdx] = useState(0);
  const still = motionReduced(reduce);
  const [auto, setAuto] = useState(!still); // avance automático pausado
  const [hold, setHold] = useState(false); // dedo, ratón o foco encima: pausa temporal
  const [userNav, setUserNav] = useState(false); // solo se anuncia lo que la persona pide
  const [drag, setDrag] = useState(0);
  const dragRef = useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const justDragged = useRef(false); // un deslizamiento no cuenta como toque en otra tarjeta

  const go = useCallback((to: number, byUser = true) => {
    setIdx(((to % n) + n) % n);
    if (byUser) { setUserNav(true); setAuto(false); } // interactuar detiene la reproducción automática
  }, [n]);

  // Avance automático pausado (6,5 s). Se libera al desmontar o al pausarlo.
  useEffect(() => {
    if (!auto || hold || still) return;
    const id = window.setInterval(() => { if (!document.hidden) setIdx((i) => (i + 1) % n); }, 6500);
    return () => window.clearInterval(id);
  }, [auto, hold, still, n]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(n - 1); }
  };

  // Deslizar con el dedo: la tarjeta sigue al dedo 1:1 y decide al soltar
  const down = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragRef.current = { x: e.clientX, id: e.pointerId, moved: false };
    setHold(true);
  };
  const move = (e: React.PointerEvent) => {
    const d = dragRef.current; if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* noop */ } }
    if (d.moved) setDrag(dx);
  };
  const up = (e: React.PointerEvent) => {
    const d = dragRef.current; dragRef.current = null;
    setHold(false);
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    setDrag(0);
    justDragged.current = d.moved;
    if (d.moved && Math.abs(dx) > 45) go(idx + (dx < 0 ? 1 : -1));
  };

  const cur = SLIDES[idx];
  return (
    <div className={`wc ${still ? "wc-still" : ""}`}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="wc-stage" role="region" aria-roledescription="carrusel" aria-label="Funciones de TE ESCUCHO. Usa las flechas izquierda y derecha para cambiar de diapositiva."
        tabIndex={0} onKeyDown={onKey}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {SLIDES.map((s, i) => {
          let off = i - idx;
          if (off > n / 2) off -= n;
          if (off < -n / 2) off += n;
          const active = off === 0;
          const far = Math.abs(off) > 1;
          return (
            <div key={s.key} className={`wc-slide ${active ? "is-active" : ""} ${drag ? "is-drag" : ""}`}
              role="group" aria-roledescription="diapositiva" aria-label={`${i + 1} de ${n}: ${s.title}`} aria-hidden={!active}
              style={{
                transform: `translate3d(calc(${off * 74}% + ${drag}px), 0, ${-Math.abs(off) * 150}px) rotateY(${-off * 32}deg) scale(${active ? 1 : 0.9})`,
                opacity: far ? 0 : active ? 1 : 0.5, zIndex: 10 - Math.abs(off),
              }}
              onClick={() => { if (justDragged.current) { justDragged.current = false; return; } if (!active && !far) go(i); }}>
              <span className="wc-shine" aria-hidden />
              <Illustration k={s.key} />
              <p className="wc-kicker">{s.kicker}</p>
              <h3 className="wc-title">{s.title}</h3>
              <p className="wc-desc">{s.desc}</p>
              <span className="sr-only">{s.alt}</span>
            </div>
          );
        })}
      </div>

      <div className="wc-ctrl">
        <button type="button" className="wc-arrow prev" onClick={() => go(idx - 1)} aria-label="Diapositiva anterior">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div className="wc-dots" role="group" aria-label="Elegir diapositiva">
          {SLIDES.map((s, i) => (
            <button key={s.key} type="button" className={`wc-dot ${i === idx ? "on" : ""}`} onClick={() => go(i)}
              aria-label={`Ir a la diapositiva ${i + 1}: ${s.title}`} aria-current={i === idx ? "true" : undefined}>
              {i === idx && auto && !hold && !still && <i key={idx} className="wc-dot-fill" />}
            </button>
          ))}
        </div>
        <button type="button" className="wc-arrow next" onClick={() => go(idx + 1)} aria-label="Diapositiva siguiente">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {!still && (
          <button type="button" className="wc-play" onClick={() => { setAuto((a) => !a); setUserNav(true); }} aria-pressed={auto}
            aria-label={auto ? "Pausar el avance automático del carrusel" : "Reanudar el avance automático del carrusel"}>
            {auto ? "❚❚" : "▶"}
          </button>
        )}
      </div>
      {/* Anuncio solo cuando la persona cambia de diapositiva: nunca interrumpe a Sam por sí solo */}
      <p className="sr-only" aria-live={userNav ? "polite" : "off"} aria-atomic="true">Diapositiva {idx + 1} de {n}: {cur.title}. {cur.desc}</p>
    </div>
  );
}

/* ---------- Bienvenida ---------- */
export function WelcomeIntro({ phase, samState, sam, logo, tapToStart, reduce, onEnter }: {
  phase: "open" | "leaving"; samState: string; sam: ReactNode; logo: ReactNode;
  /** El navegador bloqueó la voz: un toque en cualquier lugar entra (y desbloquea el audio). */
  tapToStart: boolean; reduce: boolean;
  onEnter: (how: "button" | "skip" | "tap") => void;
}) {
  const still = motionReduced(reduce);
  const boxRef = useRef<HTMLDivElement>(null);
  const particles = useRef(Array.from({ length: 18 }, (_, i) => ({
    left: (i * 53) % 100, top: (i * 37) % 100, size: 3 + ((i * 7) % 6), dur: 9 + ((i * 11) % 9), delay: -((i * 13) % 17),
  }))).current;

  // El foco entra en la bienvenida (lectores de pantalla la anuncian como diálogo)
  useEffect(() => { boxRef.current?.focus({ preventScroll: true }); }, []);
  // Escape = omitir
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onEnter("skip"); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onEnter]);

  const words = INTRO_GREETING.split(" ");
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  return (
    <div className={`intro st-${samState} ${phase === "leaving" ? "intro-leave" : ""} ${still ? "intro-still" : ""} ${tapToStart ? "intro-tap" : ""}`}
      role="dialog" aria-modal="true" aria-labelledby="intro-title" aria-describedby="intro-desc"
      onClick={tapToStart ? () => onEnter("tap") : undefined}>
      {/* ESCENA 1 — fondo, partículas, ondas de sonido y objetos 3D flotantes */}
      <div className="intro-bg" aria-hidden>
        <span className="intro-glow g1" /><span className="intro-glow g2" />
        <svg className="intro-waves" viewBox="0 0 800 200" preserveAspectRatio="none">
          <path className="w1" d="M0 100 Q50 60 100 100 T200 100 T300 100 T400 100 T500 100 T600 100 T700 100 T800 100" />
          <path className="w2" d="M0 110 Q50 150 100 110 T200 110 T300 110 T400 110 T500 110 T600 110 T700 110 T800 110" />
          <path className="w3" d="M0 95 Q100 40 200 95 T400 95 T600 95 T800 95" />
        </svg>
        {particles.map((p, i) => (
          <span key={i} className="intro-dot" style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }} />
        ))}
        <span className="intro-obj o1" /><span className="intro-obj o2" /><span className="intro-obj o3" />
        <span className="intro-hoop h1" /><span className="intro-hoop h2" />
      </div>

      <div className="intro-scroll">
        <div className="intro-top">
          <button type="button" className="intro-skip" onClick={(e) => { stop(e); onEnter("skip"); }} aria-label="Omitir la presentación y entrar en la aplicación">
            Omitir presentación
          </button>
        </div>

        <div ref={boxRef} tabIndex={-1} className="intro-main">
          {/* ESCENA 2 — identidad: logotipo con trazo luminoso y ondas expansivas */}
          <div className="intro-logo" aria-hidden>
            <span className="intro-logo-ring r1" /><span className="intro-logo-ring r2" /><span className="intro-logo-ring r3" />
            {logo}
          </div>

          {/* ESCENA 3 — Sam entra desde el fondo, se acerca, gira, flota y saluda */}
          <div className="intro-sam-stage">
            <span className="intro-pulse p1" aria-hidden /><span className="intro-pulse p2" aria-hidden /><span className="intro-pulse p3" aria-hidden />
            <div className="intro-sam"><div className="intro-sam-greet">{sam}</div></div>
            <span className="intro-floor" aria-hidden />
          </div>

          {/* ESCENA 4 — presentación */}
          <h1 id="intro-title" className="intro-title">
            <span className="sr-only">TE ESCUCHO</span>
            <span className="intro-letters" aria-hidden>
              {"TE ESCUCHO".split("").map((ch, i) => (
                <span key={i} style={{ animationDelay: `${2.05 + i * 0.055}s` }}>{ch === " " ? " " : ch}</span>
              ))}
            </span>
          </h1>
          <p className="intro-sub">Tu mundo, sin límites</p>

          {/* ESCENA 5 — saludo de Sam (también lo dice en voz alta) */}
          <p id="intro-desc" className="intro-hello">
            <span className="sr-only">{INTRO_GREETING}</span>
            <span className="intro-bubble" aria-hidden>
              {words.map((w, i) => <span key={i} style={{ animationDelay: `${2.75 + i * 0.07}s` }}>{w}&nbsp;</span>)}
            </span>
          </p>
        </div>

        {/* Carrusel de funciones */}
        <div className="intro-carousel" onClick={stop}>
          <WelcomeCarousel reduce={reduce} />
        </div>

        {/* ESCENA 6 — entrada */}
        <div className="intro-cta">
          <button type="button" className="intro-start" onClick={(e) => { stop(e); onEnter("button"); }}
            aria-label="Comenzar: entrar en TE ESCUCHO">
            <span className="intro-start-glow" aria-hidden />
            <span className="intro-start-label">COMENZAR</span>
          </button>
          <p className="intro-hint">{tapToStart ? "Toca en cualquier lugar para empezar" : "Di «comenzar» o pulsa el botón · Sam te escucha"}</p>
        </div>
      </div>
    </div>
  );
}
