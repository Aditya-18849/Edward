"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { site, testimonials, type Testimonial } from "@/content/site";
import { Headline } from "../ui/headline";
import { Photo } from "../ui/photo";
import { XMark } from "../ui/x-frame";

const previews: Testimonial[] = [
  { id: "p1", name: "Client name or identifier", quote: "A client's own words will sit here, exactly as they wrote them." },
  { id: "p2", name: "Client name or identifier", quote: "Only quotes given with written permission will be published." },
];

export function Testimonials() {
  const real = testimonials.length > 0;
  const items = real ? testimonials : site.showPreviews ? previews : [];
  const [[index, dir], setPage] = useState([0, 1]);
  if (!items.length) return null;
  const go = (d: number) => setPage(([i]) => [(i + d + items.length) % items.length, d]);
  const t = items[index];

  return (
    <section aria-labelledby="testimonials-title" className="band overflow-hidden" aria-roledescription="carousel">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Headline id="testimonials-title" lines={["Progress speaks."]} />
          {!real && <p className="label border border-bronze px-3 py-1.5 text-bronze">Preview layout. Not real reviews.</p>}
        </div>
        <div className="relative mt-12 grid min-h-[24rem] items-center lg:mt-16 lg:min-h-[26rem]" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.figure key={t.id} custom={dir}
              variants={{ in: (d: number) => ({ x: d * 90, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (d: number) => ({ x: d * -90, opacity: 0 }) }}
              initial="in" animate="on" exit="out" transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              drag={items.length > 1 ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25} style={{ touchAction: "pan-y" }}
              onDragEnd={(_, p) => { if (Math.abs(p.offset.x) > 60 || Math.abs(p.velocity.x) > 400) go(p.offset.x < 0 ? 1 : -1); }}
              className="grid cursor-grab gap-8 active:cursor-grabbing lg:grid-cols-12 lg:gap-14">
              <div className="relative aspect-square w-32 overflow-hidden bg-graphite lg:col-span-3 lg:w-full">
                {t.photo ? <Photo asset={t.photo} sizes="25vw" /> : <XMark className="absolute inset-0 m-auto h-1/2 text-ash" />}
              </div>
              <div className="self-center lg:col-span-9">
                <blockquote className="text-[clamp(1.5rem,3.4vw,3.25rem)] font-medium leading-tight tracking-tight">{real ? `“${t.quote}”` : t.quote}</blockquote>
                <figcaption className="mt-6 text-lg text-bronze">{t.name}{t.rating && <span className="ml-4 text-bone">Rated {t.rating} out of 5</span>}</figcaption>
              </div>
            </motion.figure>
          </AnimatePresence>
        </div>
        {items.length > 1 && (
          <div className="mt-8 flex items-center gap-3">
            {([[-1, "Previous testimonial", "m14 5-7 7 7 7"], [1, "Next testimonial", "m10 5 7 7-7 7"]] as const).map(([d, label, path]) => (
              <button key={d} type="button" aria-label={label} onClick={() => go(d)} className="grid h-13 w-13 place-items-center border border-ash transition-colors hover:border-bronze hover:text-bronze">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={path} /></svg>
              </button>
            ))}
            <span className="label ml-3 text-muted">{index + 1} of {items.length}</span>
          </div>
        )}
      </div>
    </section>
  );
}
