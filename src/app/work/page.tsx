import type { Metadata } from "next";
import { Nav } from "../../components/Chrome";
import { Cursor, Motion } from "../../components/Motion";
import { PlayerProvider } from "../../components/Player";
import { Footer } from "../../components/Sections";
import { WorkAll } from "../../components/Work";

export const metadata: Metadata = {
  title: "All projects",
  description: "Every brand film, AI short and social reel, grouped by brand.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <PlayerProvider>
      <Cursor />
      <Motion />
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main id="main">
        <WorkAll />
      </main>
      <Footer />
    </PlayerProvider>
  );
}
