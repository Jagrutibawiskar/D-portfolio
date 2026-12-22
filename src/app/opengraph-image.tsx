import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { profile } from "../data/profile";

export const runtime = "nodejs";
export const alt = `${profile.name} — ${profile.role} portfolio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const toData = async (rel: string) => {
  try {
    const buf = await readFile(path.join(process.cwd(), "public", rel));
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
};

export default async function OG() {
  const imgs = (
    await Promise.all([
      "media/poster/footloose-nomad.jpg",
      "media/img/gemini-generated-image-1e1l2s1e1l2s1e1l.jpg",
      "media/poster/kharvala-final-v3.jpg",
    ].map(toData))
  ).filter(Boolean) as string[];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#17110d", position: "relative", fontFamily: "serif" }}>
        <div style={{ position: "absolute", left: -200, top: -200, width: 700, height: 700, borderRadius: 700,
          background: "radial-gradient(circle, rgba(255,61,110,.55), rgba(255,61,110,0) 65%)", display: "flex" }} />
        <div style={{ position: "absolute", right: -150, bottom: -250, width: 700, height: 700, borderRadius: 700,
          background: "radial-gradient(circle, rgba(255,176,61,.5), rgba(255,176,61,0) 65%)", display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 70px", width: 620, zIndex: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#ffb38a", fontSize: 22, letterSpacing: 6, fontFamily: "sans-serif" }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: "#4ade80", display: "flex" }} /> PORTFOLIO
          </div>
          <div style={{ color: "#fff", fontSize: 84, lineHeight: 1, marginTop: 22, display: "flex" }}>{profile.name}</div>
          <div style={{ display: "flex", fontSize: 54, marginTop: 14, backgroundImage: "linear-gradient(90deg, #ff3d6e, #ff8a3d, #ffc94d)",
            backgroundClip: "text", color: "transparent", fontStyle: "italic" }}>Gen AI Video Editor</div>
          <div style={{ color: "rgba(247,241,234,.75)", fontSize: 26, marginTop: 26, lineHeight: 1.35, fontFamily: "sans-serif", display: "flex" }}>
            AI films · Brand edits · Reels · Storyboards
          </div>
          <div style={{ display: "flex", marginTop: 34, gap: 14 }}>
            {["76+ projects", "50+ AI videos", "Yellow Frames"].map((t) => (
              <div key={t} style={{ display: "flex", padding: "10px 20px", borderRadius: 40, border: "1px solid rgba(255,255,255,.25)",
                color: "#f7f1ea", fontSize: 20, fontFamily: "sans-serif" }}>{t}</div>
            ))}
          </div>
        </div>

        <div style={{ position: "relative", display: "flex", flex: 1, zIndex: 2 }}>
          {imgs[0] && <img src={imgs[0]} width={300} height={190} style={{ position: "absolute", left: 30, top: 70, borderRadius: 22, objectFit: "cover", transform: "rotate(-6deg)", border: "4px solid rgba(255,255,255,.9)" }} />}
          {imgs[1] && <img src={imgs[1]} width={330} height={210} style={{ position: "absolute", left: 160, top: 220, borderRadius: 22, objectFit: "cover", transform: "rotate(4deg)", border: "4px solid rgba(255,255,255,.9)" }} />}
          {imgs[2] && <img src={imgs[2]} width={260} height={165} style={{ position: "absolute", left: 20, top: 400, borderRadius: 22, objectFit: "cover", transform: "rotate(-3deg)", border: "4px solid rgba(255,255,255,.9)" }} />}
          <div style={{ position: "absolute", right: 40, top: 36, width: 86, height: 86, borderRadius: 86, display: "flex", alignItems: "center", justifyContent: "center",
            background: "linear-gradient(135deg, #ff3d6e, #ffb03d)", color: "#1a1410", fontSize: 34 }}>▶</div>
        </div>
        <div style={{ position: "absolute", left: 70, bottom: 30, color: "rgba(247,241,234,.55)", fontSize: 20, fontFamily: "sans-serif", display: "flex" }}>
          devesh-gund-portfolio.vercel.app
        </div>
      </div>
    ),
    size,
  );
}
