"use client";
import { useEffect, useState } from "react";
import gsap from "gsap";
import { usePathname } from "next/navigation";
import { profile } from "../data/profile";

const LINKS = ["About", "Work", "Reels", "Services", "Experience", "Contact"];

export function Preloader() {
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const o = { v: 0 };
    const tl = gsap.timeline();
    tl.to(o, { v: 100, duration: 1.8, ease: "power2.inOut", onUpdate: () => setN(Math.round(o.v)) })
      .to(".loader", { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "power4.inOut" })
      .add(() => { setDone(true); window.dispatchEvent(new Event("loaded")); }, "-=0.5");
    return () => { tl.kill(); };
  }, []);
  if (done) return null;
  return (
    <div className="loader" role="status" aria-label="Loading">
      <div className="loader__ring" />
      <div className="loader__count">{n}<small>%</small></div>
      <div className="loader__label">Rendering frames</div>
      <div className="loader__bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
    </div>
  );
}

export function Nav() {
  const base = usePathname() === "/" ? "" : "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = 0;
    const on = () => {
      const y = scrollY;
      setScrolled(y > 40);
      setHidden(y > last && y > 400);
      last = y;
    };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("locked", open);
  }, [open]);
  return (
    <>
      <header className={`nav ${scrolled ? "is-scrolled" : ""} ${hidden && !open ? "is-hidden" : ""}`}>
        <a href={`${base}#top`} className="nav__logo magnetic" aria-label={`${profile.name}, home`}>{profile.initials}<span>.</span></a>
        <nav className="nav__links" aria-label="Primary">
          {LINKS.map((l) => <a key={l} href={`${base}#${l.toLowerCase()}`}><span data-text={l}>{l}</span></a>)}
        </nav>
        <a href={`${base}#contact`} className="btn btn--gold btn--sm magnetic nav__cta">Let&apos;s talk</a>
        <button className={`nav__burger ${open ? "is-open" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"}>
          <span /><span />
        </button>
      </header>
      <div id="menu" className={`menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        {LINKS.map((l, i) => (
          <a key={l} href={`${base}#${l.toLowerCase()}`} onClick={() => setOpen(false)} style={{ transitionDelay: `${0.05 * i + 0.15}s` }} tabIndex={open ? 0 : -1}>
            <small>0{i + 1}</small>{l}
          </a>
        ))}
      </div>
    </>
  );
}
