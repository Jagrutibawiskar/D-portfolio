"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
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

const FEATURED = 6;
const featured = landscape.length ? landscape : videos;

export function Work() {
  const cats = useMemo(() => ["All", ...Array.from(new Set(featured.map((v) => v.category)))], []);
  const [cat, setCat] = useState("All");
  const list = useMemo(() => (cat === "All" ? featured : featured.filter((v) => v.category === cat)), [cat]);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced() || !grid.current) return;
    gsap.fromTo(grid.current.children, { y: 50, opacity: 0, rotateX: -12, scale: 0.96 },
      { y: 0, opacity: 1, rotateX: 0, scale: 1, stagger: 0.07, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: grid.current, start: "top 90%", once: true } });
  }, [cat]);

  return (
    <section className="work section" id="work">
      <div className="section__head section__head--row">
        <div>
          <span className="kicker">02 — Featured work</span>
          <Split text="Brand films & *AI stories*" />
        </div>
        <div className="filters" role="tablist" aria-label="Filter featured work">
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? "is-active" : ""}`} onClick={() => setCat(c)}>
              {c} <sup>{c === "All" ? featured.length : featured.filter((v) => v.category === c).length}</sup>
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid--featured" ref={grid}>
        {list.slice(0, FEATURED).map((v, i) => <VideoCard key={v.id} v={v} list={list} index={i} />)}
      </div>
      <div className="center">
        <Link href="/work" className="btn btn--gold magnetic">View all {videos.length} projects <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}

const REELS_HOME = 11;
export function Reels() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const list = reels.slice(0, REELS_HOME);
  useEffect(() => {
    if (prefersReduced() || !track.current) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".reel");
      // reveal: cards rise and un-tilt as they enter
      gsap.from(cards, { y: 90, rotateX: -25, opacity: 0, scale: 0.9, stagger: { each: 0.06, from: "start" }, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: track.current, start: "top 88%", once: true } });
      // parallax: alternate columns drift at different speeds while scrolling normally
      const mm = gsap.matchMedia();
      mm.add("(min-width: 700px)", () => {
        cards.forEach((c, i) => {
          const dir = i % 2 ? -1 : 1;
          gsap.fromTo(c, { y: 40 * dir }, { y: -40 * dir, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 } });
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  if (!reels.length) return null;
  return (
    <section className="reels" id="reels" ref={root}>
      <div className="reels__head">
        <div>
          <span className="kicker">03 — Vertical</span>
          <Split text="Reels made for *the scroll*" />
        </div>
        <p>Short-form edits for Instagram, Shorts and stories. Hover to preview, click to watch with sound.</p>
      </div>
      <div className="reels__track" ref={track}>
        {list.map((v, i) => <VideoCard key={v.id} v={v} list={list} index={i} className="reel" />)}
        <Link href="/work#reels" className="reel reel--more" data-cursor="Open">
          <span className="reel--more__num">+{reels.length - list.length}</span>
          <span>View all {reels.length} reels</span>
          <i aria-hidden="true">→</i>
        </Link>
      </div>
    </section>
  );
}

/* ================= /work page ================= */
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function WorkAll() {
  const groups = useMemo(() => {
    const byBrand = new Map<string, Video[]>();
    for (const v of videos) byBrand.set(v.brand, [...(byBrand.get(v.brand) ?? []), v]);
    const brandGroups = Array.from(byBrand.entries())
      .filter(([b]) => b !== "Product Film")
      .sort((a, b) => b[1].length - a[1].length)
      .map(([title, list]) => ({ id: slug(title), title, list }));
    const other = byBrand.get("Product Film") ?? [];
    return [
      ...brandGroups,
      ...(other.length ? [{ id: "more-edits", title: "More edits", list: other }] : []),
      { id: "reels", title: "All reels", list: reels },
    ];
  }, []);
  const [active, setActive] = useState(groups[0]?.id);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      groups.forEach((g) =>
        ScrollTrigger.create({ trigger: `#${g.id}`, start: "top 40%", end: "bottom 40%", onToggle: (st) => st.isActive && setActive(g.id) }));
      if (prefersReduced()) return;
      gsap.from(".workall__hero > *", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out" });
      gsap.utils.toArray<HTMLElement>(".brand__grid").forEach((grid) =>
        gsap.from(grid.children, { y: 50, opacity: 0, scale: 0.95, stagger: 0.05, duration: 0.8, ease: "power3.out",
          scrollTrigger: { trigger: grid, start: "top 92%", once: true } }));
    }, root);
    return () => ctx.revert();
  }, [groups]);

  return (
    <div ref={root}>
      <header className="workall__hero section">
        <span className="kicker">Portfolio</span>
        <h1 className="workall__title">All <em>projects</em></h1>
        <p className="workall__sub">{videos.length} edits across {groups.length - 1} collections, from brand films and AI shorts to social reels. Pick a brand to jump to it.</p>
      </header>
      <nav className="brandnav" aria-label="Collections">
        <div className="brandnav__in">
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`} className={`chip ${active === g.id ? "is-active" : ""}`}>
              {g.title} <sup>{g.list.length}</sup>
            </a>
          ))}
        </div>
      </nav>
      {groups.map((g, gi) => (
        <section key={g.id} id={g.id} className="brand section">
          <div className="brand__head">
            <span className="brand__num">{String(gi + 1).padStart(2, "0")}</span>
            <h2 className="brand__title">{g.title}</h2>
            <span className="brand__count">{g.list.length} {g.list.length === 1 ? "video" : "videos"}</span>
          </div>
          <div className="brand__grid">
            {g.list.map((v, i) => <VideoCard key={v.id} v={v} list={g.list} index={i} />)}
          </div>
        </section>
      ))}
      <div className="center workall__back"><Link href="/#contact" className="btn btn--gold magnetic">Start a project <span aria-hidden="true">→</span></Link></div>
    </div>
  );
}
