"use client";
import { useRef, useState } from "react";
import { POOLS } from "@/lib/content";
import { headerHeight, reduced, ScrollTrigger, useGSAP } from "@/lib/motion";
import type { Ripple } from "@/lib/ripple";
import { Pic, src } from "./Pic";
import { Rise } from "./Motion";

/** Scroll moves from pool to pool. Each change is a ring of water that carries the next photograph. */
export function Pools() {
  const ref = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ripple = useRef<Ripple | null>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [on, setOn] = useState(0);
  const n = POOLS.length;

  useGSAP(() => {
    let cur = 0, dead = false, started = false;
    trigger.current = ScrollTrigger.create({
      trigger: ref.current, start: () => `top top+=${headerHeight()}`, end: "bottom bottom",
      onUpdate: (s) => {
        const i = Math.min(n - 1, Math.floor(s.progress * n));
        if (i !== cur) { cur = i; setOn(i); ripple.current?.show(i); }
      },
    });
    if (reduced()) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return;
      started = true;
      io.disconnect();
      import("@/lib/ripple")
        .then((m) => m.createRipple(canvas.current!, POOLS.map((p) => src(p.img, innerWidth > 700 ? 1600 : 800))))
        .then((r) => {
          if (dead || !r) { r?.dispose(); return; }
          ripple.current = r;
          canvas.current!.classList.add("live");
          r.show(cur);
        })
        .catch(() => {});
    }, { rootMargin: "100% 0px" });
    io.observe(ref.current!);
    return () => { dead = true; io.disconnect(); ripple.current?.dispose(); ripple.current = null; };
  }, { scope: ref });

  const jump = (i: number) => {
    const t = trigger.current!;
    dispatchEvent(new CustomEvent("page:go", { detail: t.start + ((i + 0.5) / n) * (t.end - t.start) }));
  };
  return (
    <section id="pools" className="pools" ref={ref} tabIndex={-1} aria-labelledby="pools-title">
      <div className="stage pools-stage">
        <div className="pools-pic">
          <Pic name={POOLS[on].img} alt={POOLS[on].alt} sizes="(min-width: 900px) 62vw, 100vw" />
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <div className="pools-text">
          <Rise id="pools-title">Which water today?</Rise>
          <ol>
            {POOLS.map((p, i) => (
              <li key={p.name} data-on={i === on || undefined}>
                <button aria-expanded={i === on} aria-controls={`pool-${i}`} onClick={() => jump(i)}>{p.name}</button>
                <div className="fold" id={`pool-${i}`} inert={i !== on}>
                  <div>
                    <p>{p.text}</p>
                    <p className="meta"><span>{p.fact}</span><span>{p.hours}</span></p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
