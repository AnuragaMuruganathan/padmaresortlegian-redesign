"use client";
import { useRef, useState } from "react";
import { DISTANCES, FOOTER, SITE } from "@/lib/content";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import type { Bali, Cam } from "@/lib/bali";
import { Rise } from "./Motion";

const out = { target: "_blank", rel: "noopener" } as const;
// The views look north-west along the beach, which keeps the open sea on the left, under the text.
const ALL: Cam = { x: 3, z: -9, d: 49, yaw: 0.62, pitch: 0.56 };
const SKY: Cam = { x: 4, z: -24, d: 175, yaw: 0, pitch: 1.35 };
/** One view per destination, in the order of DISTANCES. */
const VIEWS: Cam[] = [
  { x: 0.5, z: 0.5, d: 10, yaw: 0.7, pitch: 0.62 },
  { x: 0.7, z: 1.9, d: 15, yaw: 0.65, pitch: 0.66 },
  { x: 2.4, z: -2.4, d: 19, yaw: 0.55, pitch: 0.62 },
  { x: -3.2, z: -4.8, d: 26, yaw: 0.55, pitch: 0.58 },
  { x: 3, z: -10.5, d: 44, yaw: 0.62, pitch: 0.58 },
];

/** The last stop: the island itself, and the real road from the resort to each place around it. */
export function Visit() {
  const ref = useRef<HTMLElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const fly = useRef<(i: number) => void>(() => {});
  const [on, setOn] = useState(-1);

  useGSAP(() => {
    const box = map.current!, calm = reduced();
    const cam: Cam = { ...(calm ? ALL : SKY) }, look = { x: 0, y: 0 };
    const roads = [...box.querySelectorAll<SVGPathElement>("path")], pins = [...box.querySelectorAll<HTMLElement>(".pin")];
    let gl: Bali | null = null, dead = false, seen = calm, arrived = false, active = -1, places: { road: number[][] }[] = [], queued = false, moving = 0;

    const paint = () => {
      queued = false;
      if (!gl || !box.clientWidth) return;
      const W = box.clientWidth, H = box.clientHeight, b = box.getBoundingClientRect(), t = text.current!.getBoundingClientRect();
      const left = t.right < b.right - 80 && t.top < b.bottom - 80 ? t.right - b.left : 0; // the column the text stands in
      const room = (W - left) / H, far = Math.max(1, 1.2 / room);
      const at = gl.draw({ ...cam, d: cam.d * far, yaw: cam.yaw + look.x, pitch: cam.pitch + look.y }, left / W, moving ? Math.min(devicePixelRatio, 1) : Math.min(devicePixelRatio, 1.75));
      places.forEach((p, i) => roads[i].setAttribute("d", "M" + p.road.map((q) => at(q).map((n) => n.toFixed(1)).join(" ")).join("L")));
      // Names give way to each other: the chosen place first, then the resort, then the rest.
      const taken: number[][] = [];
      const spots = pins.map((el, i) => ({ el, i, xy: at(i ? places[i - 1].road[places[i - 1].road.length - 1] : places[0].road[0]) }));
      spots.sort((a, c) => +(c.i - 1 === active && c.i > 0) - +(a.i - 1 === active && a.i > 0) || a.i - c.i);
      for (const { el, i, xy: [x, y] } of spots) {
        const tag = el.lastElementChild as HTMLElement, w = tag.offsetWidth + 14, side = el.dataset.side === "west";
        const at = (west: boolean) => [west ? x - w : x, y - 14, west ? x : x + w, y + 14];
        const free = (r: number[]) => r[0] > left && r[2] < W && r[1] > 0 && r[3] < H && !taken.some((o) => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]);
        // A name that has no room on its own side of the pin takes the other one.
        const west = free(at(side)) ? side : !side, r = at(west);
        el.toggleAttribute("data-west", west);
        el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        const show = arrived && free(r) && (active < 0 || i === 0 || i - 1 === active);
        el.toggleAttribute("data-show", show);
        if (show) taken.push(r);
      }
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    const draw = (i: number, s: number) => {
      roads.forEach((r, k) => {
        const mine = i < 0 || k === i;
        r.toggleAttribute("data-on", k === i);
        gsap.to(r, { strokeDashoffset: mine ? 0 : 1, duration: calm ? 0 : s, delay: calm || !mine ? 0 : i < 0 ? 0.08 * k : 0.35, ease: "power2.inOut", overwrite: true });
      });
    };
    const to = (i: number, s: number) => {
      active = i;
      draw(i, i < 0 ? 1.4 : 1.6);
      if (calm) { Object.assign(cam, i < 0 ? ALL : VIEWS[i]); ask(); return; }
      moving = 1;
      gsap.to(cam, { ...(i < 0 ? ALL : VIEWS[i]), duration: s, ease: "power2.inOut", overwrite: true, onUpdate: ask, onComplete: () => { moving = 0; ask(); } });
    };
    fly.current = (i) => { if (gl) to(i, 2); else active = i; };
    const enter = () => {
      if (!gl || !seen || arrived) return;
      arrived = true;
      box.classList.add("live");
      to(active, 3);
    };

    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      import("@/lib/bali").then(async (m) => {
        const g = await m.createBali(canvas.current!, innerWidth > 700 ? 2048 : 1024);
        if (dead) { g?.dispose(); return; }
        if (!g) { box.classList.add("still"); return; }
        gl = g;
        places = m.PLACES;
        paint();
        enter();
      }).catch(() => box.classList.add("still"));
    }, { rootMargin: "120% 0px" });
    near.observe(box);
    const here = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen = true; here.disconnect(); enter(); } }, { threshold: 0.4 });
    here.observe(box);
    const ro = new ResizeObserver(ask);
    ro.observe(box);
    const tilt = (e: PointerEvent) => {
      if (calm || e.pointerType !== "mouse" || !arrived) return;
      gsap.to(look, { x: (e.clientX / innerWidth - 0.5) * -0.12, y: (e.clientY / innerHeight - 0.5) * 0.06, duration: 1.2, ease: "power3.out", overwrite: true, onUpdate: ask });
    };
    const sec = ref.current!;
    sec.addEventListener("pointermove", tilt, { passive: true });
    return () => { dead = true; near.disconnect(); here.disconnect(); ro.disconnect(); sec.removeEventListener("pointermove", tilt); gl?.dispose(); };
  }, { scope: ref });

  const pick = (i: number) => { const n = i === on ? -1 : i; setOn(n); fly.current(n); };
  return (
    <section id="visit" className="sec visit" ref={ref} tabIndex={-1} aria-labelledby="visit-title">
      <div className="visit-stage">
        <div className="visit-map" ref={map} aria-hidden="true">
          <canvas ref={canvas} />
          <svg>{DISTANCES.map(([n]) => <path key={n} pathLength={1} />)}</svg>
          <div className="pin home" data-side="west"><span>Padma Resort Legian</span></div>
          {DISTANCES.map(([n]) => <div key={n} className="pin" data-side={n === "Tanah Lot" || n === "Kuta" ? "west" : "east"}><span>{n}</span></div>)}
        </div>
        <div className="visit-text" ref={text}>
          <div className="visit-head">
            <Rise id="visit-title">Come down to the&nbsp;water.</Rise>
            <div className="row">
              <a className="btn" href={SITE.book} {...out}>Book Your Stay</a>
              <a className="link" href={`https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}`} {...out}>WhatsApp Us</a>
            </div>
          </div>
          <div className="visit-low">
          <ul className="roads" aria-label="Distances from the resort. Choose one to see the road on the map.">
            {DISTANCES.map(([name, km], i) => (
              <li key={name}><button aria-pressed={i === on} onClick={() => pick(i)}><span>{name}</span><b>{km}&nbsp;km</b></button></li>
            ))}
          </ul>
          <address>
            <p><span>Jl. Padma No.&nbsp;1, Legian</span> <span>Bali 80361, Indonesia</span> <a href="https://www.google.com/maps/search/?api=1&query=Padma+Resort+Legian" {...out}>Open in Maps</a></p>
            <p><a href={`tel:${SITE.phone.replace(/ /g, "")}`}>{SITE.phone}</a> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
          </address>
          </div>
        </div>
      </div>
      <footer>
        <ul>{FOOTER.map(([label, href]) => <li key={label}><a href={href} {...out}>{label}</a></li>)}</ul>
        <p><span translate="no">© Padma Resort Legian.</span> Map: <a href="https://s2maps.eu" {...out}>Sentinel-2 cloudless by EOX</a>, <a href="https://www.openstreetmap.org/copyright" {...out}>© OpenStreetMap</a></p>
      </footer>
    </section>
  );
}
