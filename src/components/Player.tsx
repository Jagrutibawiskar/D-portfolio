"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Video } from "../data/media";

type Ctx = { open: (list: Video[], index: number) => void };
const PlayerCtx = createContext<Ctx>({ open: () => {} });
export const usePlayer = () => useContext(PlayerCtx);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Video[]>([]);
  const [idx, setIdx] = useState(-1);
  const vid = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const isOpen = idx >= 0;
  const cur = isOpen ? list[idx] : null;

  const open = useCallback((l: Video[], i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setList(l);
    setIdx(i);
  }, []);
  const close = useCallback(() => {
    vid.current?.pause();
    setIdx(-1);
    lastFocus.current?.focus();
  }, []);
  const step = useCallback((d: number) => setIdx((i) => (i + d + list.length) % list.length), [list.length]);

  useEffect(() => {
    if (!isOpen) return;
    document.documentElement.classList.add("locked");
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("locked");
    };
  }, [isOpen, close, step]);

  useEffect(() => {
    if (cur && vid.current) vid.current.play().catch(() => {});
  }, [cur]);

  return (
    <PlayerCtx.Provider value={{ open }}>
      {children}
      <div
        className={`lightbox ${isOpen ? "is-open" : ""}`}
        role="dialog" aria-modal="true" aria-label={cur ? cur.title : "Video player"} aria-hidden={!isOpen}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <button ref={closeBtn} className="lightbox__close" onClick={close} aria-label="Close video">✕</button>
        {cur && (
          <div className={`lightbox__body ${cur.vertical ? "is-vertical" : ""}`}>
            <video key={cur.id} ref={vid} src={cur.full} poster={cur.poster} controls playsInline autoPlay />
            <div className="lightbox__cap">
              <b>{cur.title}</b>
              <span>{cur.brand} · {cur.category} · {idx + 1}/{list.length}</span>
            </div>
          </div>
        )}
        {list.length > 1 && (
          <>
            <button className="lightbox__nav prev" onClick={() => step(-1)} aria-label="Previous video">←</button>
            <button className="lightbox__nav next" onClick={() => step(1)} aria-label="Next video">→</button>
          </>
        )}
      </div>
    </PlayerCtx.Provider>
  );
}
