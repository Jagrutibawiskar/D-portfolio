"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { landscape, reels, showreel, videos, type Video } from "../data/media";
import { usePlayer } from "./Player";
import { prefersReduced, Split, Tilt } from "./Motion";

const fmt = (s: number) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "");

export function VideoCard({ v, list, index, className = "" }: { v: Video; list: Video[]; index: number; className?: string }) {
  const { open } = usePlayer();
  const vid = useRef<HTMLVideoElement>(null);
  const play = () => {
    const el = vid.current;
    if (!el) return;
    if (!el.src) el.src = v.preview; // lazy: load preview only on first hover
    el.play().catch(() => {});
  };
  const stop = () => { vid.current?.pause(); };
  return (
    <Tilt className={`card ${v.vertical ? "card--v" : ""} ${className}`} max={7} data-cursor="Play">
      <button className="card__btn" onClick={() => open(list, index)} onMouseEnter={play} onMouseLeave={stop} onFocus={play} onBlur={stop}
        aria-label={`Play ${v.title} by ${v.brand}`}>
        <div className="card__media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.poster} alt="" loading="lazy" decoding="async" />
          <video ref={vid} muted loop playsInline preload="none" aria-hidden="true" />
          <span className="card__play" aria-hidden="true">▶</span>
          {v.duration > 0 && <span className="card__dur">{fmt(v.duration)}</span>}
        </div>
        <div className="card__info">
          <span className="card__tag">{v.category}</span>
          <h3>{v.title}</h3>
          <span className="card__brand">{v.brand}</span>
        </div>
      </button>
    </Tilt>
  );
}

export function Showreel() {
  const root = useRef<HTMLElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const { open } = usePlayer();
  useEffect(() => {
    const el = vid.current;
    if (!el || !showreel) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!el.src) el.src = showreel.preview; el.play().catch(() => {}); } else el.pause();
    }, { rootMargin: "200px" });
    io.observe(el);
    const ctx = gsap.context(() => {
      if (prefersReduced()) return;
      gsap.fromTo(".showreel__frame", { scale: 0.55, borderRadius: 40, rotateX: 25 },
        { scale: 1, borderRadius: 12, rotateX: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } });
    }, root);
    return () => { io.disconnect(); ctx.revert(); };
  }, []);
  if (!showreel) return null;
  return (
    <section className="showreel" ref={root} aria-label="Showreel">
      <button className="showreel__frame" onClick={() => open([showreel], 0)} data-cursor="Play" aria-label={`Play showreel: ${showreel.title}`}>
        <video ref={vid} muted loop playsInline preload="none" poster={showreel.poster} aria-hidden="true" />
        <span className="showreel__label"><span>Showreel</span><b>{new Date().getFullYear()}</b></span>
        <span className="showreel__play" aria-hidden="true">▶</span>
      </button>
    </section>
  );
}

const PAGE = 9;
export function Work() {
  const cats = useMemo(() => ["All", ...Array.from(new Set(landscape.concat(videos).map((v) => v.category)))], []);
  const [cat, setCat] = useState("All");
  const [shown, setShown] = useState(PAGE);
  const list = useMemo(() => (cat === "All" ? videos : videos.filter((v) => v.category === cat)), [cat]);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced() || !grid.current) return;
    gsap.fromTo(grid.current.children, { y: 60, opacity: 0, rotateX: -15 }, { y: 0, opacity: 1, rotateX: 0, stagger: 0.06, duration: 0.9, ease: "power3.out" });
  }, [cat]);

  return (
    <section className="work section" id="work">
      <div className="section__head section__head--row">
        <div>
          <span className="kicker">02 — Selected work</span>
          <Split text="Brand edits & *films*" />
        </div>
        <div className="filters" role="tablist" aria-label="Filter work">
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? "is-active" : ""}`}
              onClick={() => { setCat(c); setShown(PAGE); }}>
              {c} <sup>{c === "All" ? videos.length : videos.filter((v) => v.category === c).length}</sup>
            </button>
          ))}
        </div>
      </div>
      <div className="grid" ref={grid}>
        {list.slice(0, shown).map((v, i) => <VideoCard key={v.id} v={v} list={list} index={i} />)}
      </div>
      {list.length === 0 && <p className="empty">New work is being added. Check back soon.</p>}
      {shown < list.length && (
        <div className="center"><button className="btn btn--ghost magnetic" onClick={() => setShown(shown + PAGE)}>Load more ({list.length - shown})</button></div>
      )}
    </section>
  );
}

export function Reels() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReduced() || !track.current) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const dist = () => track.current!.scrollWidth - innerWidth + 80;
      gsap.to(track.current, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: root.current, pin: true, scrub: 0.6, start: "top top", end: () => `+=${dist()}`, invalidateOnRefresh: true },
      });
    });
    return () => mm.revert();
  }, []);
  if (!reels.length) return null;
  return (
    <section className="reels" id="reels" ref={root}>
      <div className="reels__head">
        <span className="kicker">03 — Vertical</span>
        <Split text="Reels made for *the scroll*" />
        <p>Short-form edits for Instagram, Shorts and stories. Hover a reel to preview it, click to watch with sound.</p>
      </div>
      <div className="reels__track" ref={track}>
        {reels.map((v, i) => <VideoCard key={v.id} v={v} list={reels} index={i} className="reel" />)}
      </div>
    </section>
  );
}
