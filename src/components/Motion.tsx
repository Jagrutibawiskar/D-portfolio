"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth scroll, scroll progress bar, generic reveal animations, magnetic buttons. */
export function Motion() {
  useEffect(() => {
    const reduced = prefersReduced();
    let lenis: Lenis | null = null;
    const cleanups: (() => void)[] = [];
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (!reduced) {
      lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      // Smooth in-page anchors (also "/#id" links when already on the home page)
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href*='#']");
        if (!a) return;
        const url = new URL(a.href);
        if (url.pathname !== location.pathname || !url.hash || url.hash.length < 2) return;
        const el = document.querySelector(url.hash);
        if (el) { e.preventDefault(); lenis!.scrollTo(el as HTMLElement, { offset: url.hash === "#top" ? 0 : -90 }); history.replaceState(null, "", url.hash); }
      };
      document.addEventListener("click", onClick);
      cleanups.push(() => document.removeEventListener("click", onClick));
      if (location.hash) setTimeout(() => { const el = document.querySelector(location.hash); if (el) lenis!.scrollTo(el as HTMLElement, { offset: -90, immediate: true }); }, 300);
    }

    const ctx = gsap.context(() => {
      gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
      // Count-up numbers anywhere on the page
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const to = Number(el.dataset.to || 0);
        if (reduced) { el.textContent = String(to); return; }
        const o = { v: 0 };
        gsap.to(o, { v: to, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 95%", once: true },
          onUpdate: () => (el.textContent = String(Math.round(o.v))) });
      });
      if (reduced) return;
      gsap.utils.toArray<HTMLElement>(".reveal-up").forEach((el) =>
        gsap.from(el, { y: 36, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 96%" } }),
      );
      gsap.utils.toArray<HTMLElement>(".split").forEach((el) => {
        gsap.from(el.querySelectorAll(".w > span"), {
          yPercent: 110, rotateX: -60, opacity: 0, stagger: 0.05, duration: 1, ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 94%" },
        });
      });
    });

    // Magnetic buttons
    const mags = document.querySelectorAll<HTMLElement>(".magnetic");
    const onMove = (e: MouseEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4 });
    };
    const onLeave = (e: MouseEvent) => gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.4)" });
    if (!reduced) mags.forEach((m) => { m.addEventListener("mousemove", onMove); m.addEventListener("mouseleave", onLeave); });

    // Refresh once fonts and media have settled
    const t = setTimeout(() => ScrollTrigger.refresh(), 800);
    return () => {
      clearTimeout(t);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      cleanups.forEach((f) => f());
      mags.forEach((m) => { m.removeEventListener("mousemove", onMove); m.removeEventListener("mouseleave", onLeave); });
    };
  }, []);
  return <div className="progress" aria-hidden="true" />;
}

/** Heading whose words animate in on scroll. Words wrapped in *asterisks* render gold italic. */
export function Split({ text, as: Tag = "h2", className = "" }: { text: string; as?: "h1" | "h2" | "h3"; className?: string }) {
  return (
    <Tag className={`split ${className}`} aria-label={text.replace(/\*/g, "")}>
      {text.split(" ").map((w, i) => {
        const em = w.startsWith("*");
        const clean = w.replace(/\*/g, "");
        return (
          <span className="w" key={i} aria-hidden="true">
            <span className={em ? "em" : undefined}>{clean}</span>
          </span>
        );
      })}
    </Tag>
  );
}

/** Custom cursor with contextual label (reads data-cursor from hovered elements). */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || prefersReduced()) return;
    document.documentElement.classList.add("has-cursor");
    const xr = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3" });
    const yr = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3" });
    const move = (e: MouseEvent) => {
      xr(e.clientX); yr(e.clientY);
      gsap.set(dot.current, { x: e.clientX, y: e.clientY });
    };
    const over = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      ring.current?.classList.toggle("is-hover", !!t);
      setLabel(t?.dataset.cursor ?? "");
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  return (
    <>
      <div ref={ring} className={`cursor ${label ? "has-label" : ""}`} aria-hidden="true"><span>{label}</span></div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}

/** Mouse-driven 3D tilt with a gold glare. */
export function Tilt({ children, className = "", max = 10, ...rest }: React.HTMLAttributes<HTMLDivElement> & { max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.MouseEvent) => {
    if (prefersReduced()) return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    gsap.to(el, { rotateY: (px - 0.5) * max * 2, rotateX: (0.5 - py) * max * 2, duration: 0.5, ease: "power2.out", transformPerspective: 900 });
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
  };
  const leave = () => gsap.to(ref.current, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1,0.5)" });
  return (
    <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={leave} {...rest}>
      {children}
      <i className="tilt__glare" aria-hidden="true" />
    </div>
  );
}
