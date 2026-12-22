"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { profile } from "../data/profile";
import { brands, reels, stills, videos } from "../data/media";
import { prefersReduced, Split, Tilt } from "./Motion";

export function Marquee() {
  const words = ["AI Video", "Brand Films", "Reels", "Storyboards", "Ads", "Motion", "Color", "Sound", ...brands];
  const row = [...words, ...words];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">{row.map((w, i) => <span key={i}>{w}<i>✦</i></span>)}</div>
    </div>
  );
}

export function About() {
  const clip = reels[3] ?? videos[0];
  const vid = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = vid.current;
    if (!el || !clip) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!el.src) el.src = clip.preview; el.play().catch(() => {}); } else el.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [clip]);
  const facts = [
    { k: "Currently", v: profile.experience[0] ? `${profile.experience[0].role} · ${profile.experience[0].company.replace(/ \(.*\)/, "")}` : profile.role },
    { k: "Based in", v: profile.location },
    { k: "Education", v: profile.education[0] ? `${profile.education[0].degree}` : "" },
    { k: "Languages", v: profile.languages.join(" · ") },
  ];
  return (
    <section className="about section" id="about">
      <div className="section__head section__head--row">
        <div>
          <span className="kicker">01 — About</span>
          <Split text="Editing at the speed of *imagination.*" />
        </div>
      </div>
      <div className="bento">
        <Tilt className="bento__video" max={6}>
          {clip && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={clip.poster} alt="" />
              <video ref={vid} muted loop playsInline preload="none" aria-hidden="true" />
            </>
          )}
          <div className="bento__badge" aria-hidden="true">
            <svg viewBox="0 0 100 100"><defs><path id="c" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
              <text><textPath href="#c">GEN AI · VIDEO EDITOR · STORYTELLER · </textPath></text></svg>
            <b>✦</b>
          </div>
          <div className="bento__name"><b>{profile.name}</b><span>{profile.tagline}</span></div>
        </Tilt>

        <div className="bento__intro reveal-up">
          <p className="lead">{profile.summary}</p>
          <div className="about__actions">
            {profile.resume && <a href={profile.resume} className="btn btn--gold magnetic" download>Download resume <span aria-hidden="true">↓</span></a>}
            <a href="#contact" className="link-arrow">Start a project <span>→</span></a>
          </div>
        </div>

        {profile.impact.map((s, i) => (
          <div className={`bento__stat reveal-up ${i === 0 ? "is-hot" : ""}`} key={s.label}>
            <b><span className="count" data-to={s.value}>0</span>{s.suffix}</b>
            <span>{s.label}</span>
          </div>
        ))}

        <ul className="bento__facts reveal-up">
          {facts.filter((f) => f.v).map((f) => <li key={f.k}><span>{f.k}</span><b>{f.v}</b></li>)}
        </ul>
      </div>
    </section>
  );
}

const SERVICES = [
  { icon: "✦", t: "AI Video Generation", d: "Text- and image-to-video scenes, AI product shots, characters and worlds that would be too costly to shoot." },
  { icon: "◐", t: "Brand Films & Ads", d: "Product launches and campaign films, cut for story, pace and brand consistency." },
  { icon: "▮", t: "Reels & Social", d: "Hook-first vertical edits with motion text, sound design and festive or trend-led content." },
  { icon: "▦", t: "AI Storyboards", d: "Fast visual pre-production: AI storyboards and animatics so clients can approve before production." },
];
const STEPS = [["Brief", "Goals, audience, references"], ["Storyboard", "AI frames & animatic"], ["Generate", "AI shots & footage"], ["Edit", "Cut, grade, sound, motion"], ["Deliver", "Every format, every platform"]];

export function Services() {
  return (
    <section className="services section" id="services">
      <div className="section__head">
        <span className="kicker">04 — What I do</span>
        <Split text="From prompt to *final cut*" />
      </div>
      <div className="services__grid">
        {SERVICES.map((s, i) => (
          <article className="svc reveal-up" key={s.t}>
            <div className="svc__top"><span className="svc__ico" aria-hidden="true">{s.icon}</span><span className="svc__num">0{i + 1}</span></div>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
            <a href="#contact" className="svc__link">Start this project <span aria-hidden="true">→</span></a>
          </article>
        ))}
      </div>
      <ol className="process">
        {STEPS.map(([b, s], i) => <li className="process__step reveal-up" key={b}><em>0{i + 1}</em><b>{b}</b><span>{s}</span></li>)}
      </ol>
    </section>
  );
}

export function Tools() {
  return (
    <section className="tools section" aria-labelledby="tools-h">
      <div className="section__head">
        <span className="kicker">05 — Toolkit</span>
        <Split text="Tools I *work with*" />
      </div>
      <div className="toolgrid">
        {profile.toolGroups.map((g) => (
          <Tilt key={g.title} className="toolcard reveal-up" max={6}>
            <div className="toolcard__head"><span aria-hidden="true">{g.icon}</span><h3>{g.title}</h3><em>{g.items.length}</em></div>
            <ul>{g.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </Tilt>
        ))}
      </div>
      <h3 className="tools__sub reveal-up">Core capabilities</h3>
      <ul className="caps">
        {profile.capabilities.map((c, i) => <li key={c} className="reveal-up"><em>0{i + 1}</em>{c}</li>)}
      </ul>
    </section>
  );
}

export function Experience() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(".xp__card", { y: 50, opacity: 0, stagger: 0.12, clearProps: "transform,opacity", duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".xp", start: "top 88%", once: true } });
      gsap.from(".edu__item", { y: 30, opacity: 0, stagger: 0.1, clearProps: "transform,opacity", duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".edu", start: "top 92%", once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  if (!profile.experience.length && !profile.education.length) return null;
  return (
    <section className="experience section" id="experience" ref={root}>
      <div className="section__head">
        <span className="kicker">06 — Experience</span>
        <Split text="Where I've *worked*" />
      </div>
      <div className="xp">
        {profile.experience.map((j, i) => (
          <article className={`xp__card ${i === 0 ? "is-current" : ""}`} key={j.company + j.period}>
            <div className="xp__top">
              <span className="xp__logo" aria-hidden="true">{j.company.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("")}</span>
              <div className="xp__who"><h3>{j.role}</h3><p>{j.company}</p></div>
              <span className="xp__period">{i === 0 && <i className="pulse" />}{j.period}</span>
            </div>
            <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </article>
        ))}
      </div>
      {profile.education.length > 0 && (
        <div className="edu">
          <h3 className="edu__title">Education</h3>
          {profile.education.map((e) => (
            <div className="edu__item" key={e.degree}>
              <span className="edu__ico" aria-hidden="true">🎓</span>
              <div><b>{e.degree}</b><span>{e.school}</span></div>
              <em>{e.period}</em>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function Gallery() {
  const [sel, setSel] = useState<number | null>(null);
  if (!stills.length) return null;
  return (
    <section className="gallery section" id="gallery">
      <div className="section__head">
        <span className="kicker">07 — Stills</span>
        <Split text="Frames & *demos*" />
      </div>
      <div className="filmstrip" aria-label="AI stills">
        {[0, 1].map((row) => {
          const items = stills.filter((_, i) => i % 2 === row);
          return (
            <div key={row} className={`filmstrip__row ${row ? "is-rev" : ""}`}>
              {[...items, ...items].map((s, i) => (
                <button key={i} className="filmstrip__item" onClick={() => setSel(stills.indexOf(s))} data-cursor="View"
                  aria-label={`Enlarge ${s.title}`} tabIndex={i < items.length ? 0 : -1} aria-hidden={i >= items.length}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.title} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          );
        })}
      </div>
      {sel !== null && (
        <div className="lightbox is-open" role="dialog" aria-modal="true" aria-label={stills[sel].title} onClick={() => setSel(null)}>
          <button className="lightbox__close" onClick={() => setSel(null)} aria-label="Close" autoFocus>✕</button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lightbox__img" src={stills[sel].src} alt={stills[sel].title} />
        </div>
      )}
    </section>
  );
}

const ICONS: Record<string, string> = {
  Instagram: "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z",
  LinkedIn: "M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.6V9h3.5v11.5z",
  YouTube: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z",
  Behance: "M7.8 11.3c.9-.4 1.4-1.1 1.4-2.2 0-2-1.5-2.6-3.3-2.6H0v11h6.1c2.2 0 4.3-1.1 4.3-3.6 0-1.5-.7-2.6-2.6-2.6zM2.7 8.4h2.6c1 0 1.9.3 1.9 1.4 0 1.1-.7 1.5-1.7 1.5H2.7V8.4zm2.8 7.2H2.7v-3h2.9c1.2 0 1.9.5 1.9 1.6 0 1.1-.9 1.4-2 1.4zM15.6 7.5h5.1V6.2h-5.1v1.3zm2.7 2c-2.8 0-4.6 2-4.6 4.6 0 2.7 1.7 4.6 4.6 4.6 2.2 0 3.6-1 4.3-3.1h-2.2c-.2.8-1.2 1.2-2 1.2-1.5 0-2.2-.8-2.2-2.3h6.5c.1-3-1.2-5-4.4-5zm-2.1 3.6c.1-1.2.9-2 2.1-2 1.3 0 1.9.7 2 2h-4.1z",
  Email: "M2 4h20v16H2V4zm10 7L4 6v12h16V6l-8 5z",
};
export function SocialIcons({ className = "socials" }: { className?: string }) {
  return (
    <ul className={className}>
      {profile.socials.map((s) => (
        <li key={s.label}>
          <a href={s.href} target="_blank" rel="noopener noreferrer" className="magnetic" aria-label={s.label}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[s.label] ?? ICONS.Email} /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Contact() {
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `Hi ${profile.name.split(" ")[0]},\n\n${f.get("msg")}\n\nProject type: ${f.get("type")}\n— ${f.get("name")} (${f.get("email")})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`New project: ${f.get("type")}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const tiles = [
    profile.email && { icon: "✉", label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    profile.phone && { icon: "☏", label: "Phone / WhatsApp", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    ...profile.socials.filter((s) => s.label !== "Email").map((s) => ({ icon: "in", label: s.label, value: s.href.replace(/^https?:\/\/(www\.)?/, ""), href: s.href })),
    { icon: "⌖", label: "Location", value: profile.location, href: "" },
  ].filter(Boolean) as { icon: string; label: string; value: string; href: string }[];
  return (
    <section className="contact section" id="contact">
      <div className="contact__panel">
        <div className="contact__glow" aria-hidden="true" />
        <div className="contact__left">
          <span className="kicker kicker--light">08 — Contact</span>
          <h2 className="contact__big">Let&apos;s make <em>something unreal.</em></h2>
          <p className="contact__lede"><span className="pulse" /> Open to freelance and full-time roles. I usually reply within 24 hours.</p>
          <div className="contact__tiles">
            {tiles.map((t) => {
              const inner = (<><i aria-hidden="true">{t.icon}</i><span>{t.label}</span><b>{t.value}</b></>);
              return t.href
                ? <a key={t.label} className="ctile magnetic" href={t.href} target={t.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{inner}</a>
                : <div key={t.label} className="ctile">{inner}</div>;
            })}
          </div>
        </div>
        <form className="form" onSubmit={submit}>
          <h3 className="form__title">Tell me about your project</h3>
          <div className="form__row">
            <div className="field"><input id="f-name" name="name" required placeholder=" " autoComplete="name" /><label htmlFor="f-name">Your name</label></div>
            <div className="field"><input id="f-email" name="email" type="email" required placeholder=" " autoComplete="email" /><label htmlFor="f-email">Email</label></div>
          </div>
          <fieldset className="pills">
            <legend>Project type</legend>
            {["AI video", "Brand film / Ad", "Reels", "Storyboard", "Other"].map((o, i) => (
              <label key={o}><input type="radio" name="type" value={o} defaultChecked={i === 0} /><span>{o}</span></label>
            ))}
          </fieldset>
          <div className="field"><textarea id="f-msg" name="msg" rows={3} required placeholder=" " /><label htmlFor="f-msg">Brief, timeline, budget…</label></div>
          <button className="btn btn--gold magnetic" type="submit">Send message <span aria-hidden="true">→</span></button>
          <p className="form__note" aria-live="polite">{sent ? "Your email app should open with the message ready to send." : ""}</p>
        </form>
      </div>
    </section>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer__glow footer__glow--1" aria-hidden="true" />
      <div className="footer__glow footer__glow--2" aria-hidden="true" />

      <div className="footer__cta">
        <div>
          <p className="footer__eyebrow"><span className="pulse" /> Available for new projects</p>
          <h2 className="footer__headline">Have a story to tell? <em>Let&apos;s cut it together.</em></h2>
        </div>
        <a href="/#contact" className="footer__orb magnetic" data-cursor="Talk" aria-label="Go to contact form">
          <svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="fo" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" /></defs>
            <text><textPath href="#fo">LET&apos;S TALK · LET&apos;S TALK · LET&apos;S TALK · </textPath></text></svg>
          <b>↗</b>
        </a>
      </div>

      <div className="footer__top">
        <div className="footer__brand">
          <a href="/#top" className="nav__logo">{profile.initials}<span>.</span></a>
          <p>{profile.tagline}. Brand films, reels and AI-generated stories from storyboard to final cut.</p>
          <SocialIcons className="socials socials--dark" />
        </div>
        <nav className="footer__col" aria-label="Footer">
          <h4>Navigate</h4>
          {["About", "Work", "Reels", "Services", "Experience", "Contact"].map((l) => <a key={l} href={`/#${l.toLowerCase()}`}>{l}</a>)}
          <a href="/work">All projects</a>
        </nav>
        <div className="footer__col">
          <h4>Services</h4>
          {["AI Video Generation", "Brand Films & Ads", "Reels & Social", "AI Storyboards"].map((l) => <a key={l} href="/#services">{l}</a>)}
        </div>
        <div className="footer__col">
          <h4>Contact</h4>
          {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
          {profile.phone && <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>}
          <span>{profile.location}</span>
          {profile.resume && <a href={profile.resume} download className="footer__resume">Download resume ↓</a>}
        </div>
      </div>

      <div className="footer__huge" aria-hidden="true">{profile.name}</div>

      <div className="footer__bottom">
        <span>© {year} {profile.name}. All rights reserved.</span>
        <span className="footer__made">Edited with ✦ AI, crafted by hand</span>
        <a href="/#top" className="totop magnetic" aria-label="Back to top">↑</a>
      </div>
    </footer>
  );
}
