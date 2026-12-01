"use client";

import Image from "next/image";
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Chapter, Photo } from "@/lib/photos";
import Lightbox from "./Lightbox";

// Repeating rhythm of large and small frames on a 6-column grid.
const SPANS = [
  "col-span-6 sm:col-span-4 sm:row-span-2",
  "col-span-3 sm:col-span-2",
  "col-span-3 sm:col-span-2",
  "col-span-3",
  "col-span-3",
];

function Frame({ photo, span, onOpen }: { photo?: Photo; span: string; onOpen: () => void }) {
  const base = `relative overflow-hidden rounded-[1.75rem] ${span}`;
  if (!photo) return <div className={`${base} empty`} aria-hidden />;
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${photo.alt}`}
      className={`${base} empty group cursor-zoom-in`}
      // The frame opens like an iris the first time it scrolls into view.
      initial={{ opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, 40rem" className="object-cover transition-transform duration-700 group-hover:scale-105" />
    </motion.button>
  );
}

export default function Gallery({ chapters }: { chapters: Chapter[] }) {
  const all = chapters.flatMap((c) => c.photos);
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 25 });
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ref.current?.querySelectorAll("section").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // On narrow screens, keep the current chapter visible in the bar.
  useEffect(() => {
    const link = ref.current?.querySelector<HTMLElement>("nav a[aria-current=true]");
    const list = link?.closest("ul");
    if (link && list) {
      list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [active]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={ref} className="mx-auto max-w-6xl px-5">
        <nav aria-label="Chapters" className="sticky top-3 z-20 mx-auto w-fit max-w-full overflow-hidden rounded-full border border-white bg-white/60 backdrop-blur-xl">
          <ul className="relative flex gap-1 overflow-x-auto p-1.5">
            {chapters.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} aria-current={active === c.id} className="relative block whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium aria-[current=true]:text-white">
                  {active === c.id && <motion.span layoutId="here" className="absolute inset-0 rounded-full bg-iris" />}
                  <span className="relative">{c.title}</span>
                </a>
              </li>
            ))}
          </ul>
          <motion.div className="h-0.5 origin-left bg-gradient-to-r from-blush via-iris to-aqua" style={{ scaleX: progress }} />
        </nav>

        {chapters.map((c) => (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-20 py-16 sm:py-24">
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 id={`${c.id}-title`} className="display text-5xl sm:text-7xl">{c.title}</h2>
              <p className="max-w-xs text-pretty">{c.note}</p>
            </div>
            <div className="grid auto-rows-[11rem] grid-cols-6 gap-3 sm:auto-rows-[15rem] sm:gap-4">
              {c.photos.length
                ? c.photos.map((p, i) => (
                    <Frame key={p.src} photo={p} span={SPANS[i % SPANS.length]} onOpen={() => setOpen(all.indexOf(p))} />
                  ))
                : SPANS.slice(0, 3).map((s) => <Frame key={s} span={s} onOpen={close} />)}
            </div>
            {!c.photos.length && (
              <p className="mt-4 text-sm">Add photos to <code className="font-semibold">photos/{c.id}</code> to fill this chapter.</p>
            )}
          </section>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && <Lightbox photos={all} index={open} onChange={setOpen} onClose={close} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
