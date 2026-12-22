"""Scan drive/ and produce web-ready media + src/data/media.json.
Run: python tools/build_media.py  (from the project root)
"""
import json, os, re, subprocess, sys, shutil
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "drive")
OUT = os.path.join(ROOT, "public", "media")
FF = imageio_ffmpeg.get_ffmpeg_exe()
VID = (".mp4", ".mov", ".m4v", ".webm", ".mkv")
IMG = (".jpg", ".jpeg", ".png", ".webp")

for d in ("preview", "full", "poster", "img"):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)

def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60].strip("-")

def probe(path):
    r = subprocess.run([FF, "-i", path], capture_output=True, text=True, errors="ignore")
    m = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", r.stderr)
    d = re.search(r"Duration: (\d+):(\d+):(\d+\.?\d*)", r.stderr)
    rot = re.search(r"rotate\s*:\s*(-?\d+)|rotation of (-?\d+)", r.stderr)
    w, h = (int(m.group(1)), int(m.group(2))) if m else (16, 9)
    if rot and abs(int(rot.group(1) or rot.group(2))) in (90, 270):
        w, h = h, w
    dur = int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3)) if d else 0
    return w, h, dur

def run(args):
    subprocess.run([FF, "-y", "-loglevel", "error"] + args, check=False)

BRANDS = ["britime", "beitime", "footloose", "kimia", "kharvala", "logues", "milton",
          "ethnicity", "kanya", "yf", "brother"]

def brand_of(name):
    n = name.lower()
    for b in BRANDS:
        if b in n:
            return {"beitime": "Britime", "yf": "YF", "brother": "Brother"}.get(b, b.title())
    if re.match(r"(?i)rk", name):
        return "RK"
    if re.search(r"(?i)\b(apex|airpro|altitude|atlas|comet|solana)\b", name):
        return "Product Launch"
    if name.lower().startswith("gen-") or "demo clip" in name.lower():
        return "AI Short Film"
    return "Product Film"

def category(name, folder, w, h):
    n = (name + " " + folder).lower()
    if n.startswith("gen-") or "video clips" in n or "demo clip" in n:
        return "AI Generated"
    if "ai" in n.split() or "storyboard" in n or "grilar" in n or "ai " in n:
        return "AI Generated"
    if h > w:
        return "Reels"
    return "Brand Films"

def title_of(name):
    m = re.match(r"(?i)gen-4(?: turbo)?\s+(.*)", name)
    if m:  # AI prompt filenames: keep a short, readable phrase
        words = re.sub(r"(?i)^cinematic\s+", "", m.group(1)).split()
        return "AI · " + " ".join(words[:5]).rstrip(",.").title()
    t = re.sub(r"(?i)\b(v\d+|final|copy|high res+|1280\.600|with text|\d{2,4}x\d{2,4})\b", "", name)
    t = re.sub(r"[_\-]+", " ", t)
    t = re.sub(r"(?i)\s+h(\s+\d+)?\s*$", "", t)
    t = re.sub(r"(?i)^rk\s*(\d)", r"RK \1", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t.title() if t else name

items, images, seen = [], [], set()
for dirpath, _, files in os.walk(SRC):
    folder = os.path.relpath(dirpath, SRC)
    for f in sorted(files):
        p = os.path.join(dirpath, f)
        base, ext = os.path.splitext(f)
        ext = ext.lower()
        if f.endswith(".part"):
            continue
        if ext in IMG:
            s = slug(base)
            dst = os.path.join(OUT, "img", s + ".jpg")
            if not os.path.exists(dst):
                run(["-i", p, "-vf", "scale='min(1600,iw)':-2", "-q:v", "4", dst])
            images.append({"src": f"/media/img/{s}.jpg", "title": f"AI Frame {len(images) + 1:02}", "folder": folder})
            continue
        if ext not in VID:
            continue
        s = slug(base)
        if s in seen:
            s += "-2"
        seen.add(s)
        w, h, dur = probe(p)
        vert = h > w
        scale_p = "scale=-2:540" if not vert else "scale=360:-2"
        scale_f = "scale='min(1280,iw)':-2" if not vert else "scale='min(720,iw)':-2"
        prev = os.path.join(OUT, "preview", s + ".mp4")
        full = os.path.join(OUT, "full", s + ".mp4")
        post = os.path.join(OUT, "poster", s + ".jpg")
        start = str(min(2, dur * 0.15)) if dur else "0"
        if not os.path.exists(post):
            run(["-ss", start, "-i", p, "-frames:v", "1", "-vf", scale_p.replace("540", "720").replace("360", "540"), "-q:v", "3", post])
        if not os.path.exists(prev):
            run(["-ss", start, "-t", "6", "-i", p, "-an", "-vf", scale_p + ",fps=24",
                 "-c:v", "libx264", "-preset", "veryfast", "-crf", "30", "-pix_fmt", "yuv420p",
                 "-movflags", "+faststart", prev])
        if not os.path.exists(full):
            run(["-i", p, "-vf", scale_f, "-c:v", "libx264", "-preset", "veryfast", "-crf", "25",
                 "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", full])
        items.append({
            "id": s, "title": title_of(base), "brand": brand_of(base),
            "category": category(base, folder, w, h), "folder": folder,
            "vertical": vert, "duration": round(dur),
            "preview": f"/media/preview/{s}.mp4",
            "full": f"/media/full/{s}.mp4",
            "poster": f"/media/poster/{s}.jpg",
        })
        print("ok", s, w, h, round(dur), flush=True)

js = json.dumps({"videos": items, "images": images}, indent=1)
with open(os.path.join(ROOT, "src", "data", "media.json"), "w", encoding="utf-8") as fh:
    fh.write(js)
print("videos", len(items), "images", len(images))
