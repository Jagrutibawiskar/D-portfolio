"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { profile } from "../data/profile";
import { brands, showreel, videos } from "../data/media";
import { usePlayer } from "./Player";
import { prefersReduced } from "./Motion";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { open } = usePlayer();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = prefersReduced();
      const intro = () => {
        if (reduced) return;
        gsap.timeline()
          .from(".hero__title .word", { yPercent: 120, rotateX: -80, opacity: 0, stagger: 0.12, duration: 1.4, ease: "expo.out" })
          .from(".hero .fade", { y: 30, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out" }, "-=0.9");
      };
      addEventListener("loaded", intro, { once: true });
      if (!reduced)
        gsap.to(".hero__inner", { yPercent: 30, opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      // stat counters
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const to = Number(el.dataset.to || 0);
        const o = { v: 0 };
        gsap.to(o, { v: to, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 95%" }, onUpdate: () => (el.textContent = String(Math.round(o.v))) });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="hero" ref={root} id="top">
      <HeroScene />
      <div className="hero__vignette" />
      <div className="hero__inner">
        <p className="eyebrow fade"><span className="pulse" /> Available for projects · {profile.location}</p>
        <h1 className="hero__title" aria-label={profile.role}>
          <span className="line"><span className="word">Gen&nbsp;AI</span></span>
          <span className="line"><span className="word gold italic">Video</span></span>
          <span className="line"><span className="word outline">Editor</span></span>
        </h1>
        <p className="hero__sub fade">
          I&apos;m <strong>{profile.name}</strong>. I make brand films, reels and AI-generated stories that hold attention from the first frame.
        </p>
        <div className="hero__actions fade">
          <a href="#work" className="btn btn--gold magnetic">See my work</a>
          {showreel && (
            <button className="btn btn--ghost magnetic" onClick={() => open([showreel], 0)}>
              <span className="play" aria-hidden="true">▶</span> Play showreel
            </button>
          )}
        </div>
      </div>
      <div className="hero__meta fade">
        <div><b className="count" data-to={videos.length}>0</b><span>Projects</span></div>
        <div><b className="count" data-to={brands.length}>0</b><span>Brands</span></div>
        <div><b>AI</b><span>Native workflow</span></div>
      </div>
      <a href="#about" className="hero__scroll fade" aria-label="Scroll to about"><span>Scroll</span><i /></a>
    </section>
  );
}
