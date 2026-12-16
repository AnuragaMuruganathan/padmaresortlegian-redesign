"use client";
import { useRef } from "react";
import { opened } from "@/lib/intro";
import { reduced, ScrollTrigger, useGSAP } from "@/lib/motion";
import type { Water } from "@/lib/water";
import { Pic, src } from "./Pic";

/** The camera surfaces in the Main Pool on arrival, and goes back under as the page scrolls on. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    if (reduced()) return;
    let water: Water | null = null, dead = false;
    const frame = canvas.current!.parentElement!;
    const level = (p: number) => Math.min(p * 1.12, 1);
    const trigger = ScrollTrigger.create({
      trigger: ref.current, start: "top top", end: "bottom bottom",
      onUpdate: (s) => water?.setLevel(level(s.progress)),
    });
    import("@/lib/water")
      .then((m) => m.createWater(canvas.current!, src("hero", innerWidth > 700 ? 1920 : 1080), () => frame.classList.add("live")))
      .then((w) => {
        if (dead) { w?.dispose(); return; }
        if (!w) { frame.classList.add("still"); return; }
        water = w;
        w.setLevel(level(trigger.progress));
        opened.then(w.rise);
      })
      .catch(() => frame.classList.add("still"));
    return () => { dead = true; water?.dispose(); };
  }, { scope: ref });

  return (
    <section id="top" className="hero" ref={ref} tabIndex={-1} aria-labelledby="hero-title">
      <h1 id="hero-title" className="unseen">Padma Resort Legian, a five-star beachfront resort in Bali</h1>
      <div className="stage hero-stage">
        <div className="pool">
          <Pic name="hero" alt="The Main Pool at Padma Resort Legian on a clear morning, palms and a flowering pavilion at the water’s edge" sizes="100vw" eager className="poster" />
          <canvas ref={canvas} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
