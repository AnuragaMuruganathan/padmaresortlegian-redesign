import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const headerHeight = () => document.querySelector("header")?.offsetHeight ?? 0;

/** A clip that shows everything above a moving waterline. p: 0 is full of water, 1 is drained. */
export function waterline(p: number, seed = 0) {
  if (p >= 1) return "none";
  const amp = 3.2 * Math.sin(Math.PI * Math.min(p * 1.02, 1));
  let d = "polygon(0% 0%, 100% 0%";
  for (let i = 20; i >= 0; i--) {
    const x = i / 20;
    const y = p * 106 - 3 + amp * Math.sin(x * 9 + seed + p * 9) + amp * 0.5 * Math.sin(x * 21 - p * 13 + seed);
    d += `, ${x * 100}% ${y.toFixed(2)}%`;
  }
  return d + ")";
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
