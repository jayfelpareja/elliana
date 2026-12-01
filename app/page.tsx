import Hero from "@/components/Hero";
import Gallery from "@/components/Gallery";
import { getChapters } from "@/lib/photos";
import { site } from "@/lib/site";

export default function Home() {
  const chapters = getChapters();
  return (
    <main>
      <Hero chapters={chapters} />
      <Gallery chapters={chapters} />
      <footer className="px-6 pb-20 pt-10 text-center">
        <p className="display mx-auto max-w-xl text-3xl text-balance sm:text-4xl">{site.closing}</p>
        <a href="#top" className="pill mt-8 inline-block">Back to the top</a>
      </footer>
    </main>
  );
}
