"use client";
import { useRef, type CSSProperties } from "react";
import { openPage } from "@/lib/intro";
import { gsap, useGSAP } from "@/lib/motion";

/** A horizontal band of the original logo file, given as fractions of its height. */
function Band({ from, to, className = "" }: { from: number; to: number; className?: string }) {
  const h = to - from;
  return (
    <div className={`band ${className}`} style={{ top: `${from * 100}%`, height: `${h * 100}%` }}>
      <img src="/img/logo.webp" width={300} height={222} alt="" style={{ height: `${100 / h}%`, top: `${(-from / h) * 100}%` } as CSSProperties} />
    </div>
  );
}
const WATER = 0.2477, DEEP = 0.478, N = 16;

/** What is left of the white sheet once the water has fallen to p. */
function sheet(p: number) {
  const amp = 4 * Math.sin(Math.PI * p);
  let d = "polygon(0% 101%";
  for (let i = 0; i <= 24; i++) {
    const x = i / 24, y = p * 112 - 6 + amp * Math.sin(x * 7 + p * 8) + amp * 0.4 * Math.sin(x * 17 - p * 11);
    d += `,${(x * 100).toFixed(1)}% ${y.toFixed(2)}%`;
  }
  return d + ",100% 101%)";
}

/** The Padma mark is a lotus and its reflection. Here it comes up out of the water, then the water falls away to the pool. */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const root = document.documentElement, el = ref.current!;
    if (!root.classList.contains("intro")) { openPage(); return; }
    const q = gsap.utils.selector(el), logo = q(".intro-logo")[0] as HTMLElement, white = q(".intro-sheet")[0] as HTMLElement;
    const strips = q(".strip img"), w = logo.clientWidth, wave = { a: 1, t: 0 }, s = { p: 0 };
    const ripple = () => strips.forEach((m, i) => {
      const k = (i + 1) / N;
      (m as HTMLElement).style.transform = `translateX(${(Math.sin(i * 0.95 - wave.t * 9) * wave.a * k * w * 0.05).toFixed(2)}px)`;
    });
    const done = () => { root.classList.remove("intro"); off(); };
    const tl = gsap.timeline({ onComplete: done });
    tl.set(el, { visibility: "visible" })
      .fromTo(q(".intro-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.out" }, 0.05)
      .fromTo(q(".lotus img"), { yPercent: 25.5 }, { yPercent: 0, duration: 1.15, ease: "power3.out" }, 0.25)
      .fromTo(q(".strip"), { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.035 }, 0.4)
      .to(wave, { a: 0, t: 1.5, duration: 1.7, ease: "power1.out", onUpdate: ripple }, 0.25)
      .fromTo(q(".word"), { yPercent: 100, clipPath: "inset(0% 0% 100% 0%)" }, { yPercent: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "expo.out", stagger: 0.12 }, 0.9)
      .to(q(".intro-line"), { opacity: 0, duration: 0.4 }, 1.35)
      .add(() => {
        // Measured now, because the header may have changed size since the page opened.
        const a = logo.getBoundingClientRect(), b = document.querySelector(".logo img")!.getBoundingClientRect();
        gsap.to(logo, { x: b.left - a.left, y: b.top - a.top, scale: b.width / a.width, duration: 1.1 / tl.timeScale(), ease: "power3.inOut" });
      }, 1.95)
      .to(s, { p: 1, duration: 1.25, ease: "power2.inOut", onUpdate: () => { white.style.clipPath = sheet(s.p); } }, 1.95)
      .add(openPage, 2.55); // the camera is still under water when the sheet starts to fall, and surfaces behind it
    ripple();
    // Anyone who starts using the page gets it sooner.
    const hurry = () => { tl.timeScale(3); };
    const on = ["wheel", "touchstart", "pointerdown", "keydown"];
    on.forEach((e) => addEventListener(e, hurry, { passive: true }));
    const off = () => on.forEach((e) => removeEventListener(e, hurry));
    return () => { off(); openPage(); };
  }, { scope: ref });

  return (
    <div className="intro-box" ref={ref} aria-hidden="true">
      <div className="intro-sheet" />
      <div className="intro-logo">
        <Band className="lotus" from={0} to={WATER} />
        {Array.from({ length: N }, (_, i) => (
          <Band key={i} className="strip" from={WATER + ((DEEP - WATER) * i) / N} to={WATER + ((DEEP - WATER) * (i + 1)) / N} />
        ))}
        <Band className="word" from={0.59} to={0.83} />
        <Band className="word" from={0.89} to={1} />
        <i className="intro-line" />
      </div>
    </div>
  );
}
