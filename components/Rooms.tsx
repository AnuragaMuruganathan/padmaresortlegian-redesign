"use client";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ROOMS } from "@/lib/content";
import { passDoor } from "@/lib/doorway";
import { gsap, reduced } from "@/lib/motion";
import { Pic } from "./Pic";
import { Drain, Rise } from "./Motion";

/**
 * Choosing a room walks the view out through the doorway in the current photograph and into the next one.
 * The photographs to choose from are drawn to scale, so the size of each room can be seen before it is read.
 */
export function Rooms() {
  const [on, setOn] = useState(0);
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const walk = useRef({ at: 0, want: 0, tween: null as gsap.core.Tween | null });
  const swipe = useRef({ x: 0, moved: false });
  const n = ROOMS.length, room = ROOMS[on];

  useEffect(() => {
    const w = walk.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "150% 0px" });
    io.observe(box.current!);
    return () => { io.disconnect(); w.tween?.kill(); w.tween = null; };
  }, []);

  const go = () => {
    const w = walk.current, from = w.at, to = w.want;
    if (from === to) return;
    const views = [...box.current!.children] as HTMLElement[];
    const rest = () => {
      views.forEach((v, i) => {
        v.style.cssText = `visibility:${i === to ? "visible" : "hidden"}`;
        (v.firstElementChild as HTMLElement).style.cssText = "";
      });
      w.at = to;
      w.tween = null;
    };
    if (reduced()) { rest(); return; }
    // Larger rooms lie through the door ahead. Going back, the view steps out of the same door in reverse.
    const ahead = to > from, outer = ahead ? from : to, inner = ahead ? to : from;
    const s = { p: ahead ? 0 : 1 };
    const draw = () => passDoor(box.current!, views[outer], views[inner], ROOMS[outer].door, s.p);
    draw();
    w.tween = gsap.to(s, { p: ahead ? 1 : 0, duration: 1.5, ease: "power2.inOut", onUpdate: draw, onComplete: () => { rest(); go(); } });
  };
  const choose = (i: number) => {
    const w = walk.current;
    setOn(i);
    w.want = i;
    if (w.tween) w.tween.timeScale(3.5); // a newer choice hurries the walk that is under way
    else go();
  };
  const key = (e: KeyboardEvent) => {
    const to = { ArrowRight: (on + 1) % n, ArrowLeft: (on + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    choose(to);
    tabs.current[to]?.focus();
  };
  const down = (e: PointerEvent) => { swipe.current = { x: e.clientX, moved: false }; };
  const up = (e: PointerEvent) => {
    const d = e.clientX - swipe.current.x;
    if (Math.abs(d) < 40) return;
    swipe.current.moved = true;
    choose(Math.min(n - 1, Math.max(0, on + (d < 0 ? 1 : -1))));
  };

  return (
    <section id="rooms" className="sec rooms" tabIndex={-1} aria-labelledby="rooms-title">
      <Rise id="rooms-title">Open your doors to a garden or a lagoon.</Rise>
      <Drain className="rooms-pic">
        <div className="views" ref={box} aria-hidden="true" onPointerDown={down} onPointerUp={up}
          onClick={() => { if (!swipe.current.moved) choose((on + 1) % n); }}>
          {ROOMS.map((r) => (
            <div key={r.id} className="view">
              <div><Pic name={r.img} alt="" sizes="(min-width: 900px) 64vw, 100vw" eager={near} sync /></div>
            </div>
          ))}
        </div>
      </Drain>
      <p className="scale-note">Photos sized by floor area</p>
      <div className="plan" role="tablist" aria-label="Rooms and suites" onKeyDown={key}>
        {ROOMS.map((r, i) => (
          <button key={r.id} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`tab-${r.id}`} aria-selected={i === on} aria-controls="room-panel"
            aria-label={`${r.name}, ${r.size} square metres`} tabIndex={i === on ? 0 : -1} onClick={() => choose(i)}
            style={{ "--m": Math.sqrt(r.area).toFixed(2) } as CSSProperties}>
            <span className="sq"><Pic name={r.img} alt="" sizes="160px" /></span>
            <span className="rn">{r.name}</span>
            <span className="rs">{r.size}<i>&nbsp;sqm</i></span>
          </button>
        ))}
      </div>
      <div className="room" role="tabpanel" id="room-panel" aria-labelledby={`tab-${room.id}`} tabIndex={0}>
        <div key={room.id} className="swap">
          <h3>{room.name}</h3>
          <p>{room.text}</p>
          <ul><li>{room.size}&nbsp;sqm</li><li>{room.beds}</li><li>{room.view}</li><li>{room.sleeps}</li></ul>
          <a className="btn" href={room.href} target="_blank" rel="noopener" aria-label={`Room Details: ${room.name}`}>Room Details</a>
        </div>
      </div>
    </section>
  );
}
