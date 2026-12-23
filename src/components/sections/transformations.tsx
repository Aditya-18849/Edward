"use client";
import { useRef, useState } from "react";
import { site, transformations, type Transformation } from "@/content/site";
import { Headline } from "../ui/headline";
import { Photo } from "../ui/photo";
import { outline } from "../ui/x-frame";

function PreviewSide({ solid }: { solid: boolean }) {
  return (
    <svg viewBox="0 0 1000 1250" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <rect width="1000" height="1250" fill={solid ? "#252729" : "#131517"} />
      <g transform="translate(60 150) scale(.88 .95)">
        <path d={outline} fill={solid ? "#c5a46d" : "none"} stroke={solid ? "none" : "#929292"} strokeWidth="3" strokeDasharray="10 12" />
      </g>
    </svg>
  );
}

function Compare({ item, onOpen }: { item?: Transformation; onOpen?: () => void }) {
  const [at, setAt] = useState(50);
  const sizes = "(min-width: 1024px) 55vw, 100vw";
  return (
    <figure>
      <div className="compare relative aspect-[4/5] w-full select-none overflow-hidden bg-coal sm:aspect-[6/5] lg:aspect-[5/4]">
        <div className="absolute inset-0">{item ? <Photo asset={item.after} sizes={sizes} /> : <PreviewSide solid />}</div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>{item ? <Photo asset={item.before} sizes={sizes} /> : <PreviewSide solid={false} />}</div>
        <span className="label absolute left-4 top-4 bg-obsidian px-3 py-1.5" style={{ opacity: at > 18 ? 1 : 0 }}>Before</span>
        <span className="label absolute right-4 top-4 bg-obsidian px-3 py-1.5" style={{ opacity: at < 82 ? 1 : 0 }}>After</span>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-bone" style={{ left: `${at}%` }}>
          <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center bg-bone text-obsidian">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="m8 6-5 6 5 6M16 6l5 6-5 6" /></svg>
          </span>
        </div>
        <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))}
          aria-label={`Compare before and after${item ? ` for ${item.displayName}` : ""}`} aria-valuetext={`${at}% before, ${100 - at}% after`} />
      </div>
      {onOpen && <figcaption className="mt-3"><button type="button" className="link" onClick={onOpen}>View full screen</button></figcaption>}
    </figure>
  );
}

export function Transformations() {
  const [index, setIndex] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const item = transformations[index] as Transformation | undefined;
  if (!item && !site.showPreviews) return null;

  return (
    <section id="transformations" aria-labelledby="transformations-title" className="band">
      <div className="wrap">
        <Headline id="transformations-title" lines={["Real people.", "Real progress."]} />
        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          <div data-reveal="mask" className="lg:col-span-8">
            <Compare key={item?.id ?? "preview"} item={item} onOpen={item && (() => viewer.current?.showModal())} />
          </div>
          <div className="flex flex-col justify-end lg:col-span-4">
            {item ? (
              <div aria-live="polite">
                <h3 className="display text-4xl">{item.displayName}</h3>
                <p className="label mt-2 text-bronze">{item.duration}</p>
                <p className="mt-5 text-lg">{item.outcome}</p>
                {item.measurements && (
                  <dl className="mt-6 divide-y divide-graphite border-y border-graphite">
                    {item.measurements.map((m) => <div key={m.label} className="flex justify-between gap-4 py-3"><dt className="text-muted">{m.label}</dt><dd>{m.before} to {m.after}</dd></div>)}
                  </dl>
                )}
                {item.testimonial && <blockquote className="mt-6 border-t border-graphite pt-6">“{item.testimonial}”</blockquote>}
              </div>
            ) : (
              <div data-reveal>
                <p className="label inline-block border border-bronze px-3 py-1.5 text-bronze">Preview layout. No client shown.</p>
                <p className="mt-5 text-lg">Client transformations appear here once each person has approved their photographs, timeframe and results.</p>
                <p className="mt-4 text-muted">Drag the divider to see how the comparison works.</p>
              </div>
            )}
          </div>
        </div>
        {transformations.length > 1 && (
          <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {transformations.map((t, i) => (
              <li key={t.id}>
                <button type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="group w-full text-left">
                  <span className={`relative block aspect-square overflow-hidden border-2 ${i === index ? "border-bronze" : "border-transparent"}`}><Photo asset={t.after} sizes="25vw" className="transition-transform duration-700 group-hover:scale-105" /></span>
                  <span className="mt-3 block font-semibold">{t.displayName}</span><span className="label text-muted">{t.duration}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {item && (
        <dialog ref={viewer} aria-label={`${item.displayName}, before and after`} className="h-dvh w-screen bg-obsidian text-bone">
          <div className="flex h-full flex-col p-4">
            <button type="button" className="label min-h-11 self-end px-3 text-base" onClick={() => viewer.current?.close()}>Close</button>
            <div className="grid min-h-0 flex-1 grid-rows-2 gap-2 sm:grid-cols-2 sm:grid-rows-1">
              {[item.before, item.after].map((a) => <div key={a.src} className="relative min-h-0"><Photo asset={a} sizes="50vw" className="!object-contain" /></div>)}
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
