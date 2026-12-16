"use client";
import { useEffect, useRef, useState } from "react";
import { NAV, SITE } from "@/lib/content";

export function Header() {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("main > section").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    const wide = matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    const main = document.querySelector("main")!;
    document.documentElement.classList.add("menu-open");
    main.inert = true;
    addEventListener("keydown", key);
    wide.addEventListener("change", close);
    return () => {
      document.documentElement.classList.remove("menu-open");
      main.inert = false;
      removeEventListener("keydown", key);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  const links = NAV.map(([id, label]) => (
    <li key={id}><a href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => setOpen(false)}>{label}</a></li>
  ));
  return (
    <header className="head">
      <a className="logo" href="#top" onClick={() => setOpen(false)}>
        <img src="/img/logo.webp" width={300} height={222} alt="Padma Legian, back to top" />
      </a>
      <nav className="nav" aria-label="Main"><ul>{links}</ul></nav>
      <button ref={toggle} className="toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <a className="book" href={SITE.book} target="_blank" rel="noopener">Book Now</a>
      <nav id="menu" className="menu" aria-label="Menu" hidden={!open}>
        <ul>{links}</ul>
        <p><a href={`tel:${SITE.phone.replace(/ /g, "")}`}>{SITE.phone}</a></p>
      </nav>
    </header>
  );
}
