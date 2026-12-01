"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import type { Photo } from "@/lib/photos";

type Props = { photos: Photo[]; index: number; onChange: (i: number) => void; onClose: () => void };

// Frosted glass round button.
const BUTTON =
  "grid size-12 cursor-pointer place-items-center rounded-full border border-white/30 bg-white/15 text-white shadow-lg backdrop-blur-xl transition hover:scale-105 hover:bg-white/30 active:scale-95";

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

export default function Lightbox({ photos, index, onChange, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const swiped = useRef(false);
  const photo = photos[index];
  const go = (step: number) => onChange((index + step + photos.length) % photos.length);

  // A native modal dialog gives focus trapping and focus return for free.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog?.close();
    };
  }, []);

  return (
    <motion.dialog
      ref={ref}
      data-backdrop
      aria-label="Photo viewer"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      // Clicking the padding or the bars around the photo also closes the viewer.
      onClick={(e) => { if ((e.target as HTMLElement).dataset.backdrop) onClose(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none flex-col gap-4 overflow-hidden bg-black p-4 text-white sm:p-6"
    >
      {/* Backdrop: a soft, blurred copy of the current photo. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={photo.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Image src={photo.src} alt="" fill sizes="100vw" className="scale-125 object-cover blur-3xl saturate-150" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-black/35" />
      </div>

      <div data-backdrop className="relative flex items-center justify-between">
        <p className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur-xl" aria-live="polite">
          {index + 1} of {photos.length}
        </p>
        <button type="button" className={BUTTON} onClick={onClose} aria-label="Close" autoFocus>
          <Icon path="M6 6l12 12M18 6L6 18" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <AnimatePresence initial={false}>
          <motion.div
            key={photo.src}
            className="absolute inset-0 flex cursor-grab touch-pan-y items-center justify-center active:cursor-grabbing"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onPointerDown={() => { swiped.current = false; }}
            onDragStart={() => { swiped.current = true; }}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60) go(info.offset.x < 0 ? 1 : -1); }}
            // Clicking the blurred space around the photo closes the viewer.
            onClick={(e) => { if (e.target === e.currentTarget && !swiped.current) onClose(); }}
          >
            {/* The element is sized to the photo itself, so the corners are really rounded. */}
            <Image
              src={photo.src}
              alt={photo.alt}
              width={2000}
              height={2000}
              sizes="100vw"
              draggable={false}
              className="h-auto max-h-full w-auto max-w-full select-none rounded-[2rem] shadow-2xl ring-1 ring-white/30"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div data-backdrop className="relative flex items-center justify-center gap-4">
        <button type="button" className={BUTTON} onClick={() => go(-1)} aria-label="Previous photo">
          <Icon path="M15 5l-7 7 7 7" />
        </button>
        <button type="button" className={BUTTON} onClick={() => go(1)} aria-label="Next photo">
          <Icon path="M9 5l7 7-7 7" />
        </button>
      </div>
    </motion.dialog>
  );
}