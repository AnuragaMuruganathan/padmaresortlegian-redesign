"use client";
import { useRef, type ReactNode } from "react";
import { gsap, reduced, ScrollTrigger, SplitText, useGSAP, waterline } from "@/lib/motion";

/** A photograph that appears as the water in front of it drains away. */
export function Drain({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = ref.current!, inner = el.firstElementChild as HTMLElement;
    if (reduced()) return;
    const s = { p: 0 }, seed = delay * 7;
    inner.style.clipPath = waterline(0.001, seed);
    gsap.set(inner.firstElementChild, { scale: 1.12 });
    ScrollTrigger.create({
      trigger: el, start: "top 82%", once: true,
      onEnter: () => {
        gsap.to(s, { p: 1, duration: 1.5, delay, ease: "power2.inOut", onUpdate: () => { inner.style.clipPath = waterline(s.p, seed); } });
        gsap.to(inner.firstElementChild, { scale: 1, duration: 2.1, delay, ease: "power3.out" });
      },
    });
    return () => { inner.style.clipPath = ""; };
  }, { scope: ref });
  return <div ref={ref} className={`drain ${className}`}><div className="drain-in">{children}</div></div>;
}

/** Headings rise line by line, as if from below the surface. */
export function Rise({ as: Tag = "h2", children, id }: { as?: "h1" | "h2"; children: ReactNode; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    let split: SplitText | null = null;
    // Measuring lines is layout work, so each heading waits until it is about to come on screen.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      split = SplitText.create(ref.current!, {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true, aria: "none",
        onSplit: (s) => gsap.from(s.lines, {
          yPercent: 115, rotate: 2.5, transformOrigin: "0 100%", duration: 1.15, ease: "expo.out", stagger: 0.09,
          scrollTrigger: { trigger: ref.current, start: "top 92%", once: true },
        }),
      });
    }, { rootMargin: "60% 0px" });
    io.observe(ref.current!);
    return () => { io.disconnect(); split?.revert(); };
  }, { scope: ref });
  return <Tag ref={ref} id={id}>{children}</Tag>;
}
