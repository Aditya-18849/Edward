"use client";
import { useEffect, useRef } from "react";

/**
 * All scroll-linked motion, driven by data attributes so sections stay server-rendered.
 * Content is visible in the HTML; only elements still below the fold are hidden, then revealed.
 */
export function ScrollEffects() {
  const bar = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let gone = false;
    // Loaded after hydration: the page is complete and usable without it.
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([{ gsap }, { ScrollTrigger }]) => { if (!gone) cleanup = start(gsap, ScrollTrigger); })
      .catch(() => {});

    function start(gsap: typeof import("gsap").gsap, ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        const trigger = { trigger: el, start: "top 86%", once: true };
        const kind = el.dataset.reveal;
        if (kind === "lines") gsap.from(el.querySelectorAll(".line > span"), { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: 0.09, scrollTrigger: trigger });
        else if (kind === "mask") gsap.fromTo(el, { clipPath: "polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)" }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 1.4, ease: "expo.inOut", clearProps: "clipPath", scrollTrigger: trigger });
        else if (kind === "stagger") gsap.from(el.children, { opacity: 0, y: 28, duration: 0.8, ease: "power3.out", stagger: 0.08, clearProps: "opacity,transform", scrollTrigger: trigger });
        else gsap.from(el, { opacity: 0, y: 28, duration: 0.8, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: trigger });
      });

      // Lines are drawn by uncovering them: dashes break when an SVG is stretched.
      gsap.utils.toArray<Element>("[data-draw]").forEach((path) => {
        gsap.fromTo(path, { clipPath: `inset(${path.getAttribute("data-draw")})` }, {
          clipPath: "inset(0% 0% 0% 0%)", ease: "none",
          scrollTrigger: { trigger: path.closest("[data-draw-scope]") ?? path, start: "top 75%", end: "bottom 70%", scrub: 0.5 },
        });
      });

      // The monolith opens along its own arms as the visitor leaves the hero, and closes as they reach the end.
      const spread = { tl: [-1, -1], tr: [1, -1], bl: [-1, 1], br: [1, 1] } as const;
      gsap.utils.toArray<HTMLElement>("[data-monolith]").forEach((scene) => {
        const opening = scene.dataset.monolith === "open";
        Object.entries(spread).forEach(([id, [dx, dy]]) => {
          const away = { x: dx * 70, y: dy * 60 }, home = { x: 0, y: 0 };
          gsap.fromTo(scene.querySelector(`[data-arm="${id}"]`), opening ? home : away, {
            ...(opening ? away : home), ease: "none",
            scrollTrigger: { trigger: scene, start: opening ? "top top" : "top 90%", end: opening ? "bottom top" : "center 55%", scrub: 0.4 },
          });
        });
      });
    });

    // Pointer effects: real mice only, never on touch.
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 1024px)", () => {
      const layers = gsap.utils.toArray<HTMLElement>("[data-depth]").map((el) => ({
        depth: Number(el.dataset.depth),
        x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
        y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
      }));
      const cx = gsap.quickTo(cursor.current, "x", { duration: 0.35, ease: "power3" });
      const cy = gsap.quickTo(cursor.current, "y", { duration: 0.35, ease: "power3" });
      const move = (e: PointerEvent) => {
        cx(e.clientX); cy(e.clientY);
        gsap.set(cursor.current, { opacity: 1 });
        const hot = (e.target as Element | null)?.closest?.("a, button, label, input, select, textarea");
        cursor.current?.setAttribute("data-hot", String(Boolean(hot)));
        if (window.scrollY > window.innerHeight) return;
        layers.forEach((l) => {
          l.x((e.clientX / window.innerWidth - 0.5) * l.depth);
          l.y((e.clientY / window.innerHeight - 0.5) * l.depth);
        });
      };
      const leave = () => gsap.set(cursor.current, { opacity: 0 });
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
      };
    });

    // Quiz steps, accordions and panels change the page height, so trigger positions must follow.
    let timer = 0;
    // Refreshing mid-scroll would cancel a smooth scroll to an anchor, so wait until the page is still.
    const refresh = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => (ScrollTrigger.isScrolling() ? refresh() : ScrollTrigger.refresh()), 250);
    };
    const resize = new ResizeObserver(refresh);
    resize.observe(document.body);
    return () => { clearTimeout(timer); resize.disconnect(); mm.revert(); };
    }
    return () => { gone = true; cleanup?.(); };
  }, []);

  return (
    <>
      <div ref={bar} aria-hidden="true" className="fixed inset-x-0 top-0 z-[80] h-[3px] origin-left bg-bronze" style={{ transform: "scaleX(0)" }} />
      <div ref={cursor} aria-hidden="true" className="cursor">
        <svg viewBox="0 0 26 26" className="h-full w-full"><path d="M5 3 21 23M21 3 5 23" stroke="#c5a46d" strokeWidth="1.25" /></svg>
      </div>
    </>
  );
}
