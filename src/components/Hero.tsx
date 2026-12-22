"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { profile } from "../data/profile";
import { brands, landscape, reels, showreel, videos, type Video } from "../data/media";
import { usePlayer } from "./Player";
import { prefersReduced } from "./Motion";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });
const WORDS = ["Brand Films", "AI Stories", "Social Reels", "Product Ads", "Storyboards"];

// Pick a varied set for the floating 3D stack: 3 reels + 2 landscape films.
const stack: Video[] = [reels[1], landscape[0], reels[4], landscape[2], reels[8]].filter(Boolean) as Video[];

function StackCard({ v, i, list }: { v: Video; i: number; list: Video[] }) {
  const { open } = usePlayer();
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    const t = setTimeout(() => { el.src = v.preview; el.play().catch(() => {}); }, 2200 + i * 250);
    return () => clearTimeout(t);
  }, [v.preview, i]);
  return (
    <button className={`stack__card stack__card--${i} ${v.vertical ? "is-v" : "is-h"}`} onClick={() => open(list, i)}
      data-cursor="Play" aria-label={`Play ${v.title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={v.poster} alt="" />
      <video ref={ref} muted loop playsInline preload="none" aria-hidden="true" />
      <span className="stack__tag">{v.brand}</span>
    </button>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { open } = usePlayer();
  const [w, setW] = useState(0);

  useEffect(() => {
    if (prefersReduced()) return;
    const id = setInterval(() => setW((x) => (x + 1) % WORDS.length), 2200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const reduced = prefersReduced();
    const ctx = gsap.context(() => {
      const intro = () => {
        if (reduced) return;
        gsap.timeline()
          .from(".hero__title .word", { yPercent: 120, rotateX: -80, opacity: 0, stagger: 0.12, duration: 1.3, ease: "expo.out" })
          .from(".hero .fade", { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: "power3.out" }, "-=0.9")
          .from(".stack__card", { y: 160, rotateX: -50, opacity: 0, scale: 0.7, stagger: 0.1, duration: 1.3, ease: "expo.out" }, "-=1.1");
      };
      addEventListener("loaded", intro, { once: true });
      if (!reduced) {
        gsap.to(".hero__inner", { yPercent: 25, opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
        gsap.to(".stack", { yPercent: -18, rotateX: 18, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      }
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const to = Number(el.dataset.to || 0);
        const o = { v: 0 };
        gsap.to(o, { v: to, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 95%" }, onUpdate: () => (el.textContent = String(Math.round(o.v))) });
      });
    }, root);

    // Mouse parallax on the 3D stack
    const stackEl = root.current?.querySelector<HTMLElement>(".stack__rig");
    const rx = stackEl && gsap.quickTo(stackEl, "rotationX", { duration: 0.8, ease: "power3" });
    const ry = stackEl && gsap.quickTo(stackEl, "rotationY", { duration: 0.8, ease: "power3" });
    const move = (e: PointerEvent) => {
      if (reduced || !rx || !ry) return;
      ry((e.clientX / innerWidth - 0.5) * 22);
      rx(-(e.clientY / innerHeight - 0.5) * 14);
    };
    addEventListener("pointermove", move);
    return () => { ctx.revert(); removeEventListener("pointermove", move); };
  }, []);

  return (
    <section className="hero" ref={root} id="top">
      <HeroScene />
      <div className="hero__blob hero__blob--1" aria-hidden="true" />
      <div className="hero__blob hero__blob--2" aria-hidden="true" />
      <div className="hero__vignette" />

      <div className="hero__inner">
        <p className="eyebrow fade"><span className="pulse" /> Available for projects · {profile.location}</p>
        <h1 className="hero__title" aria-label={profile.role}>
          <span className="line"><span className="word">Gen&nbsp;AI</span></span>
          <span className="line"><span className="word gold italic">Video</span></span>
          <span className="line"><span className="word outline">Editor</span></span>
        </h1>
        <p className="hero__rotator fade" aria-live="off">
          I create&nbsp;
          <span className="hero__words">
            {WORDS.map((x, i) => (
              <span key={x} className={i === w ? "is-on" : i === (w + WORDS.length - 1) % WORDS.length ? "is-off" : ""}>{x}</span>
            ))}
          </span>
        </p>
        <p className="hero__sub fade">
          I&apos;m <strong>{profile.name}</strong>, Gen AI Video Editor at Yellow Frames. I take brands from storyboard to final cut with AI visuals, motion and color.
        </p>
        <div className="hero__actions fade">
          <a href="#work" className="btn btn--gold magnetic">See my work <span aria-hidden="true">→</span></a>
          {showreel && (
            <button className="btn btn--ghost magnetic" onClick={() => open([showreel], 0)}>
              <span className="play" aria-hidden="true">▶</span> Play showreel
            </button>
          )}
        </div>
        <div className="hero__meta fade">
          <div><b><span className="count" data-to={videos.length}>0</span>+</b><span>Projects</span></div>
          <div><b><span className="count" data-to={brands.length}>0</span>+</b><span>Brands</span></div>
          <div><b><span className="count" data-to={50}>0</span>+</b><span>AI videos</span></div>
        </div>
      </div>

      <div className="stack" aria-label="Recent work">
        <div className="stack__rig">
          {stack.map((v, i) => <StackCard key={v.id} v={v} i={i} list={stack} />)}
          <div className="stack__ring" aria-hidden="true" />
        </div>
      </div>

      <div className="hero__brands fade" aria-label="Brands worked with">
        <span>Worked on</span>
        <div className="hero__brands-track">
          {[...brands, ...brands].map((b, i) => <b key={i}>{b}</b>)}
        </div>
      </div>
    </section>
  );
}
