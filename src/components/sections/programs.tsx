"use client";
import { useState } from "react";
import { programImages, programs } from "@/content/site";
import { AssessmentLink } from "../ui/assessment-link";
import { Headline } from "../ui/headline";
import { Photo } from "../ui/photo";
import { outline, strokes } from "../ui/x-frame";

/** One drawing per program, each a different treatment of the same frame. */
function Art({ id }: { id: string }) {
  const frame = { d: outline, fill: "none", stroke: "#c5a46d" };
  return (
    <svg viewBox="0 0 1000 1200" preserveAspectRatio="xMidYMin slice" className="h-full w-full" aria-hidden="true">
      <g transform="translate(0 70)">
        {id === "weight-loss" && [1.35, 1.2, 1.05, 0.9, 0.75].map((s, i) => <path key={s} {...frame} strokeWidth="4" opacity={0.25 + i * 0.18} transform={`translate(${500 - 500 * s} ${20}) scale(${s} 1)`} />)}
        {id === "muscle-building" && [0, 1, 2, 3, 4].map((i) => <path key={i} d={outline} fill={i === 4 ? "#c5a46d" : "#252729"} stroke="#c5a46d" strokeOpacity=".5" strokeWidth="3" transform={`translate(${120 - i * 30} ${100 - i * 25})`} />)}
        {id === "recomposition" && <><path {...frame} strokeWidth="4" strokeDasharray="8 14" /><path d="M500 330 660 40 930 40 605 480 850 960 610 960 500 650Z" fill="#c5a46d" /></>}
        {id === "workout-plans" && strokes.map((d, s) => <path key={d} d={d} stroke="#c5a46d" strokeWidth="110" strokeDasharray={s < 2 ? "34 14" : "50 14"} fill="none" />)}
        {id === "nutrition" && [430, 330, 230, 130].map((r, i) => <circle key={r} cx="500" cy="500" r={r} fill="none" stroke="#c5a46d" strokeWidth="60" strokeDasharray={`${r * (1.2 + i)} ${r * 7}`} transform={`rotate(${i * 80} 500 500)`} />)}
      </g>
    </svg>
  );
}

export function Programs() {
  const shown = programs.filter((p) => p.confirmed);
  const [open, setOpen] = useState(shown[0]?.id);
  return (
    <section id="programs" aria-labelledby="programs-title" className="band">
      <div className="wrap">
        <Headline id="programs-title" lines={["A plan built around", "your physique goals."]} />
        <div className="panels mt-12 grid gap-3 sm:grid-cols-2 lg:mt-16" data-reveal>
          {shown.map((p) => {
            const isOpen = p.id === open;
            const photo = programImages[p.id];
            return (
              <article key={p.id} data-open={isOpen} className="panel relative isolate min-w-0 overflow-hidden bg-graphite data-[open=true]:min-h-96 sm:min-h-96 lg:min-h-0 lg:data-[open=true]:min-h-0"
                onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(p.id)}>
                <div className="art absolute inset-0 -z-10">{photo ? <Photo asset={photo} sizes="(min-width: 1024px) 45vw, 100vw" /> : <Art id={p.id} />}</div>
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-obsidian from-15% via-obsidian/70 via-45% to-transparent" />
                <div className="flex h-full min-h-60 flex-col justify-end p-5">
                  <h3>
                    <button type="button" aria-expanded={isOpen} aria-controls={`program-${p.id}`} onClick={() => setOpen(p.id)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOpen(p.id)}
                      className="display w-full text-left text-[1.75rem] lg:text-[1.9vw] 2xl:text-[1.8rem] after:absolute after:inset-0">{p.title}</button>
                  </h3>
                  <div id={`program-${p.id}`} className="more relative"><div>
                    <div className="lg:w-80">
                      <p className="pt-4 text-lg leading-snug">{p.text}</p>
                      <p className="mt-3">{p.audience}</p>
                      <div className="pb-2 pt-3"><AssessmentLink className="link" goal={p.goal}>Assess my goals</AssessmentLink></div>
                    </div>
                  </div></div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-10"><AssessmentLink>Find my fitness plan</AssessmentLink></div>
      </div>
    </section>
  );
}
