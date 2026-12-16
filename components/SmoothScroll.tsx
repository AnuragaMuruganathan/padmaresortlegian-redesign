"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, headerHeight, reduced, ScrollTrigger } from "@/lib/motion";

const ease = (t: number) => 1 - Math.pow(1 - t, 4);

/** Smooth wheel scrolling, in-page links, and settling so that whatever is on screen is one whole section. */
export function SmoothScroll() {
  useEffect(() => {
    const calm = reduced();
    const fine = matchMedia("(pointer: fine)").matches;
    const lenis = calm || !fine ? null : new Lenis({ lerp: 0.11 });
    const top = (el: Element) => Math.round(el.getBoundingClientRect().top + scrollY - headerHeight());
    let busyUntil = 0; // a planned move is running, so a slow frame must not count as coming to rest
    const free = () => { busyUntil = 0; };
    const go = (y: number, duration = 1.2) => {
      busyUntil = performance.now() + duration * 1000 + 250;
      if (lenis) lenis.scrollTo(y, { duration, easing: ease });
      else scrollTo({ top: y, behavior: calm ? "instant" : "smooth" });
    };

    const tick = (t: number) => lenis?.raf(t * 1000);
    let idle = 0, dir = 1, last = scrollY;
    const settle = () => {
      const wait = busyUntil - performance.now();
      if (wait > 0) { idle = window.setTimeout(settle, wait); return; }
      const view = innerHeight - headerHeight(), y = Math.round(scrollY);
      if (view < 560) return;
      for (const s of document.querySelectorAll("main > section")) {
        const d = top(s) - y;
        if (d > 2 && d < view - 2) { go(dir > 0 ? y + d : y + d - view, 0.9); return; }
      }
    };
    const onScroll = () => {
      const y = scrollY;
      if (Math.abs(y - last) > 0.5) dir = y > last ? 1 : -1;
      last = y;
      clearTimeout(idle);
      idle = window.setTimeout(settle, 130);
    };
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("wheel", free, { passive: true });
    }

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const el = document.querySelector<HTMLElement>(a.getAttribute("href")!);
      if (!el) return;
      e.preventDefault();
      history.pushState(null, "", a.getAttribute("href"));
      el.focus({ preventScroll: true });
      requestAnimationFrame(() => go(top(el), 1.5));
    };
    const onPop = () => {
      const el = location.hash && document.querySelector(location.hash);
      go(el ? top(el) : 0);
    };
    // Components that need to move the page (the pool list) ask for it with an event.
    const onGo = (e: Event) => go((e as CustomEvent<number>).detail, 1.1);
    document.addEventListener("click", onClick);
    addEventListener("popstate", onPop);
    addEventListener("page:go", onGo);
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) requestAnimationFrame(() => { ScrollTrigger.refresh(); scrollTo(0, top(el)); });
    }
    return () => {
      clearTimeout(idle);
      document.removeEventListener("click", onClick);
      removeEventListener("popstate", onPop);
      removeEventListener("page:go", onGo);
      removeEventListener("scroll", onScroll);
      removeEventListener("wheel", free);
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);
  return null;
}
