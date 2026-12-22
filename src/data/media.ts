import raw from "./media.json";

export type Video = {
  id: string; title: string; brand: string; category: string; folder: string;
  vertical: boolean; duration: number; preview: string; full: string; poster: string;
};
export type Still = { src: string; title: string; folder: string };

const data = raw as { videos: Video[]; images: Still[] };

export const videos: Video[] = data.videos;
export const stills: Still[] = data.images;
const GENERIC = new Set(["Product Film", "AI Short Film", "Product Launch"]);
export const brands = Array.from(new Set(videos.map((v) => v.brand))).filter((b) => !GENERIC.has(b));
export const reels = videos.filter((v) => v.vertical);
export const landscape = videos.filter((v) => !v.vertical);
export const showreel =
  videos.find((v) => /brand film|storyboard/i.test(v.title) && !v.vertical) ?? landscape[0] ?? videos[0];
