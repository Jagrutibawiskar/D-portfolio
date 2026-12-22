# Devesh Gund — Gen AI Video Editor Portfolio

Black-and-gold portfolio built with Next.js 15, React 19, TypeScript, GSAP, Lenis and Three.js.

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Content
- Personal details: `src/data/profile.ts`
- Media list: `src/data/media.json` (generated)
- Web media: `public/media/` (previews, full videos, posters, images)

## Adding new videos
Put original files in `drive/` (git-ignored), then:
```bash
pip install imageio-ffmpeg
npm run media    # creates web versions + updates media.json
```
