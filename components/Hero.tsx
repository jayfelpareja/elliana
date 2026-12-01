"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useAnimationFrame, useTransform, type MotionValue } from "motion/react";
import { useEffect, useState } from "react";
import type { Chapter } from "@/lib/photos";
import { site } from "@/lib/site";

function ageLabel(birth: string) {
  const b = new Date(`${birth}T00:00:00`);
  const n = new Date();
  const days = Math.floor((n.getTime() - b.getTime()) / 86_400_000);
  if (Number.isNaN(days) || days < 0) return "";
  let months = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth();
  if (n.getDate() < b.getDate()) months--;
  const say = (v: number, unit: string) => `${v} ${unit}${v === 1 ? "" : "s"}`;
  return months < 1 ? `${say(days, "day")} old` : `${say(months, "month")} old`;
}

// The cut-out photo, saved as public/elliana_nb.png
const PORTRAIT = "/elliana_nb.png";

// Little hearts that float around the portrait.
const HEARTS = [
  { position: "left-[12%] top-[14%]", size: "size-6", color: "text-blush", delay: 0 },
  { position: "right-[8%] top-[24%]", size: "size-4", color: "text-iris/50", delay: 1.2 },
  { position: "right-[14%] bottom-[16%]", size: "size-7", color: "text-blush", delay: 2.1 },
  { position: "left-[6%] bottom-[36%]", size: "size-4", color: "text-blush", delay: 0.6 },
];

/** A chapter circling the portrait. Position is computed so labels stay upright. */
function Moon({ turn, offset, chapter, month }: { turn: MotionValue<number>; offset: number; chapter: Chapter; month: number }) {
  const left = useTransform(turn, (t) => `${50 + 49 * Math.cos(t + offset)}%`);
  const top = useTransform(turn, (t) => `${50 + 49 * Math.sin(t + offset)}%`);
  return (
    <motion.div className="absolute z-10 size-0" style={{ left, top }}>
      <a href={`#${chapter.id}`} aria-label={chapter.title} title={chapter.title} className="pill absolute flex size-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center !p-0 text-center leading-none shadow-lg shadow-iris/10 sm:size-16">
        {month === 0 ? (
          <span className="text-[0.55rem] sm:text-xs">Newborn</span>
        
        ) : (
          <>
            <span className="text-sm font-semibold sm:text-lg">{month}</span>
            <span className="text-[0.55rem] sm:text-xs">{month === 1 ? "Month" : "Months"}</span>
          </>
        )}
      </a>
    </motion.div>
  );
}

export default function Hero({ chapters }: { chapters: Chapter[] }) {
  const reduce = useReducedMotion();
  const [age, setAge] = useState("");
  const [paused, setPaused] = useState(false);
  // Computed in the browser so the age stays current after deployment.
  useEffect(() => setAge(site.birthDate ? ageLabel(site.birthDate) : ""), []);

  const turn = useMotionValue(-Math.PI / 2);
  useAnimationFrame((_, delta) => {
    if (!reduce && !paused) turn.set(turn.get() + delta * 0.00006);
  });

  const x = useSpring(0, { stiffness: 60, damping: 18 });
  const y = useSpring(0, { stiffness: 60, damping: 18 });

  return (
    <header
      id="top"
      className="relative grid min-h-svh items-center gap-10 overflow-hidden px-6 py-12 lg:grid-cols-[1fr_1.1fr] lg:px-16"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        x.set((e.clientX / window.innerWidth - 0.5) * 24);
        y.set((e.clientY / window.innerHeight - 0.5) * 24);
      }}
    >
      <div className="aurora -left-32 top-0 size-[28rem] bg-blush/60" />
      <div className="aurora right-0 top-1/4 size-[30rem] bg-aqua/70" />
      <div className="aurora bottom-0 left-1/3 size-[24rem] bg-iris/25" />

      <motion.div
        className="relative z-10 text-center lg:text-left"
        initial={{ opacity: 0, filter: "blur(16px)" }}
        animate={{ opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 1.2 }}
      >
        <h1 className="display text-[clamp(4rem,11vw,9.5rem)]">{site.name}</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-pretty lg:mx-0">{site.intro}</p>
        <p className="mt-2 min-h-7 font-semibold text-iris">{age}</p>
        <a href={`#${chapters[0]?.id}`} className="pill mt-5 inline-block !bg-ink !text-white hover:!bg-iris">
          See her story
        </a>
      </motion.div>

      <motion.div
        className="relative mx-auto aspect-square w-[min(78vw,36rem,78svh)]"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        style={{ x, y }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="absolute inset-0 rounded-full border border-iris/30" />
        <div className="absolute inset-[7%] rounded-full border border-white" />
        <div className="absolute inset-[13%] overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_38%,#fff_0%,#ffe3ee_48%,#f6b3cd_100%)] shadow-[0_30px_90px_-20px_rgb(246_130_180/0.65)] ring-8 ring-white/80">
          {/* A slow "breathing" motion, like a sleeping baby. */}
          <motion.div
            className="absolute left-[9%] top-[4%] aspect-[1086/1448] w-[80%] origin-bottom"
            animate={reduce ? undefined : { scale: [1, 1.025, 1] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Image
              src={PORTRAIT}
              alt={`Newborn ${site.name} wrapped snugly in her blanket`}
              fill
              preload
              sizes="(max-width: 1024px) 50vw, 24rem"
              className="object-contain drop-shadow-[0_12px_18px_rgb(150_60_100/0.25)]"
            />
          </motion.div>
        </div>
        {HEARTS.map((heart) => (
          <motion.svg
            key={heart.position}
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className={`pointer-events-none absolute z-10 drop-shadow-sm ${heart.position} ${heart.size} ${heart.color}`}
            animate={reduce ? undefined : { y: [0, -12, 0], rotate: [-8, 8, -8] }}
            transition={{ duration: 4, delay: heart.delay, repeat: Infinity, ease: "easeInOut" }}
          >
            <path d="M12 21s-8.5-5.2-8.5-11.6A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.500 3.300C20.500 15.800 12 21 12 21z" />
          </motion.svg>
        ))}
        {chapters.map((c, i) => (
          <Moon key={c.id} chapter={c} month={i} turn={turn} offset={(i / chapters.length) * Math.PI * 2} />
        ))}
      </motion.div>
    </header>
  );
}