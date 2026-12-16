"use client";
import { useEffect, useRef, useState } from "react";
import { DINING } from "@/lib/content";
import { gsap, reduced, useGSAP, waterline } from "@/lib/motion";
import { Pic } from "./Pic";
import { Rise } from "./Motion";

const FROM = 6, SPAN = 18;
const at = (h: number) => `${((h - FROM) / SPAN) * 100}%`;
const tick = (h: number) => (h === 12 ? "noon" : h === 24 ? "12 am" : h < 12 ? `${h} am` : `${h - 12} pm`);

/** Every kitchen on one clock, with the time in Bali marked on it. */
export function Dining() {
  const [on, setOn] = useState(5);
  const [under, setUnder] = useState(5);
  const [now, setNow] = useState<{ h: number; label: string } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const zone = { timeZone: "Asia/Makassar" } as const;
    const read = () => {
      const d = new Date();
      const [h, m] = new Intl.DateTimeFormat("en-GB", { ...zone, hour: "2-digit", minute: "2-digit" }).format(d).split(":").map(Number);
      setNow({ h: (h % 24) + m / 60, label: new Intl.DateTimeFormat("en-US", { ...zone, hour: "numeric", minute: "2-digit" }).format(d).toLowerCase() });
    };
    read();
    const t = setInterval(read, 30000);
    return () => clearInterval(t);
  }, []);

  useGSAP(() => {
    if (on === under) return;
    if (reduced()) { setUnder(on); return; }
    const el = top.current!, s = { p: 0 };
    el.style.clipPath = waterline(0.001);
    gsap.to(s, { p: 1, duration: 0.95, ease: "power2.inOut", onUpdate: () => { el.style.clipPath = waterline(s.p); }, onComplete: () => setUnder(on) });
  }, { dependencies: [on], revertOnUpdate: true });

  const open = now ? DINING.filter((d) => d.open.some(([a, b]) => now.h >= a && now.h < b)).length : 0;
  const d = DINING[on];
  return (
    <section id="dining" className="sec dining" tabIndex={-1} aria-labelledby="dining-title">
      <div className="dine-pic">
        <div className="layer" aria-hidden="true"><Pic name={DINING[under].img} alt="" sizes="(min-width: 900px) 46vw, 100vw" /></div>
        <div className="layer" ref={top}><Pic key={on} name={d.img} alt={d.alt} sizes="(min-width: 900px) 46vw, 100vw" eager={on !== 5} /></div>
      </div>
      <div className="dine-text">
        <Rise id="dining-title">Breakfast at first light, flames until&nbsp;late.</Rise>
        <p className="now">
          {now ? `${now.label} in Legian. ${open ? `${open} of ${DINING.length} are open now.` : "In-room dining runs 24 hours."}` : "In-room dining runs 24 hours."}
        </p>
        <div className="clock">
          <div className="hours" aria-hidden="true">{[6, 9, 12, 15, 18, 21, 24].map((h) => <span key={h} style={{ left: at(h) }}>{tick(h)}</span>)}</div>
          <ul>
            {DINING.map((x, i) => (
              <li key={x.name}>
                <button aria-pressed={i === on} onClick={() => setOn(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }}>
                  <span className="nm">{x.name}</span><span className="hr">{x.hours}</span>
                  <span className="bar" aria-hidden="true">
                    {x.open.map(([a, b]) => <i key={a} style={{ left: at(a), width: `${((b - a) / SPAN) * 100}%` }} />)}
                    {now && now.h >= FROM && <b style={{ left: at(now.h) }} />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="dine-foot">
          <p key={d.name} className="swap">{d.text}</p>
          <a className="link" href={d.href} target="_blank" rel="noopener">Visit {d.name}</a>
        </div>
      </div>
    </section>
  );
}
