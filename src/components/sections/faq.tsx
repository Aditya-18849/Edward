"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { faq } from "@/content/site";
import { Headline } from "../ui/headline";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="on-bone band">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4"><Headline id="faq-title" lines={["Before", "you start."]} className="lg:sticky lg:top-28" /></div>
        <div className="lg:col-span-8">
          {faq.filter((f) => f.approved).map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border-t border-obsidian/30 last:border-b">
                <h3>
                  <button type="button" id={`faq-q${i}`} aria-expanded={isOpen} aria-controls={`faq-a${i}`} onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-bold lg:py-6 lg:text-2xl">
                    {f.q}
                    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 transition-transform duration-500 ease-frame" style={{ transform: isOpen ? "rotate(45deg)" : "none" }} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v18M3 12h18" /></svg>
                  </button>
                </h3>
                <motion.div id={`faq-a${i}`} role="region" aria-labelledby={`faq-q${i}`} initial={false} inert={!isOpen} animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                  <p className="max-w-2xl pb-7 text-lg">{f.a}</p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
