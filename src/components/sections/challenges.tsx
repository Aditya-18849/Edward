"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { challengeImages, challenges } from "@/content/site";
import { Headline } from "../ui/headline";
import { Photo } from "../ui/photo";
import { Magnetic } from "../ui/magnetic";

// The frame, broken in the way each problem breaks it. Arm order: top left, top right, bottom left, bottom right.
type Arm = { x: number; y: number; rotate: number; pathLength: number; opacity: number };
const ok: Arm = { x: 0, y: 0, rotate: 0, pathLength: 1, opacity: 1 };
const states: Record<string, Arm[]> = {
  time: [{ ...ok, pathLength: 0.3 }, { ...ok, pathLength: 0.55 }, { ...ok, pathLength: 0.2 }, { ...ok, pathLength: 0.4 }],
  structure: [{ ...ok, x: -50, y: 90, rotate: 48 }, { ...ok, x: 70, y: -30, rotate: -25 }, { ...ok, x: 90, y: 20, rotate: 65 }, { ...ok, x: -30, y: 60, rotate: -80 }],
  nutrition: [{ ...ok, y: -60 }, { ...ok, y: 80, pathLength: 0.8 }, { ...ok, x: -90 }, { ...ok, x: 60, y: 60, pathLength: 0.6 }],
  progress: [{ ...ok, opacity: 0.25 }, { ...ok, opacity: 0.25 }, { ...ok, opacity: 0.25 }, { ...ok, opacity: 0.25 }],
};
const lines = ["M500 480 205 40", "M500 480 795 40", "M500 480 270 960", "M500 480 730 960"];

export function Challenges() {
  const [active, setActive] = useState<string>(challenges[0].id);
  return (
    <section aria-labelledby="challenges-title">
      <div className="wrap pb-20 pt-10 lg:pb-32">
        <Headline id="challenges-title" lines={["You know you want to change.", "So what's holding you back?"]} className="lg:max-w-[16em]" />
        <div className="mt-12 grid items-center gap-10 lg:mt-20 lg:grid-cols-12">
          <ol className="lg:col-span-8" data-reveal="stagger">
            {challenges.map((c, i) => {
              const open = c.id === active;
              return (
                <li key={c.id} className="border-t border-graphite last:border-b">
                  <h3>
                    <button type="button" aria-expanded={open} aria-controls={`challenge-${c.id}`}
                      onClick={() => setActive(c.id)} onPointerEnter={(e) => e.pointerType === "mouse" && setActive(c.id)}
                      className={`flex w-full items-baseline gap-4 py-5 text-left transition-colors duration-500 lg:gap-8 ${open ? "text-bone" : "text-muted"}`}>
                      <span className={`label w-6 shrink-0 text-base ${open ? "text-bronze" : ""}`}>0{i + 1}</span>
                      <span className="display text-[clamp(1.75rem,5.4vw,5rem)]">{c.title}</span>
                    </button>
                  </h3>
                  <motion.div id={`challenge-${c.id}`} initial={false} inert={!open} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                    <p className="max-w-md pb-7 pl-10 text-lg lg:pl-14">{c.text}</p>
                  </motion.div>
                </li>
              );
            })}
          </ol>
          <div className="relative -order-1 aspect-[4/3] overflow-hidden bg-coal sm:aspect-[2/1] lg:order-none lg:col-span-4 lg:aspect-[3/4]" aria-hidden="true">
            {challenges.map((c) => (
              <div key={c.id} className="absolute inset-0 transition-[opacity,scale] duration-1000 ease-frame" style={{ opacity: c.id === active ? 0.85 : 0, scale: c.id === active ? 1 : 1.08 }}>
                <Photo asset={challengeImages[c.id]} sizes="(min-width: 1024px) 33vw, 100vw" />
              </div>
            ))}
          <svg viewBox="-60 -20 1120 1040" className="absolute inset-0 m-auto h-4/5 w-4/5">
            {lines.map((d) => <path key={d} d={d} stroke="#252729" strokeWidth="6" />)}
            {lines.map((d, i) => (
              <motion.path key={d} d={d} fill="none" stroke="#c5a46d" strokeWidth="56" initial={false} animate={states[active][i]} transition={{ type: "spring", stiffness: 70, damping: 16 }} />
            ))}
          </svg>
          </div>
        </div>
      </div>
      <div className="on-bronze">
        <div className="wrap flex flex-col items-start justify-between gap-8 py-14 lg:flex-row lg:items-center lg:py-20">
          <Headline as="p" lines={["Let's find out", "where you stand."]} />
          <Magnetic><a href="#bmi" className="btn btn-dark">Calculate your fitness baseline</a></Magnetic>
        </div>
      </div>
    </section>
  );
}
