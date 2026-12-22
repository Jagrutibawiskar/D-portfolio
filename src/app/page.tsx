import { Nav, Preloader } from "../components/Chrome";
import Hero from "../components/Hero";
import { Cursor, Motion } from "../components/Motion";
import { PlayerProvider } from "../components/Player";
import { About, Contact, Experience, Footer, Gallery, Marquee, Services, Tools } from "../components/Sections";
import { Reels, Showreel, Work } from "../components/Work";

export default function Home() {
  return (
    <PlayerProvider>
      <Preloader />
      <Cursor />
      <Motion />
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <Showreel />
        <About />
        <Work />
        <Reels />
        <Services />
        <Tools />
        <Experience />
        <Gallery />
        <Contact />
      </main>
      <Footer />
    </PlayerProvider>
  );
}
