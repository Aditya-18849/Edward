import { edward, site, stock } from "@/content/site";
import { AssessmentLink } from "../ui/assessment-link";
import { Photo } from "../ui/photo";
import { strokes, XMonolith } from "../ui/x-frame";

// Anchored to the monolith's own geometry (percent of its box).
const marks = [
  { name: "Shoulders", note: "Width", x: "85%", y: "13%" },
  { name: "Waist", note: "Control", x: "60.5%", y: "46%" },
];

export function Hero() {
  const stats = site.stats.filter((s) => s.value);
  const photo = edward.hero;
  return (
    <section id="top" data-monolith="open" aria-labelledby="hero-title" className="grain relative isolate flex min-h-svh flex-col justify-end overflow-hidden pt-24">
      {/* A key light behind the figure */}
      <div aria-hidden="true" className="absolute inset-0 -z-20" style={{ background: "radial-gradient(60% 65% at 64% 34%, #34322d 0%, #17181a 48%, #090a0b 82%)" }} />

      <div className="hero-visual absolute inset-0 -z-10">
        {!photo && (
          <div className="absolute inset-0 opacity-45">
            <div className="absolute -inset-4" data-depth="-14"><Photo asset={stock.hero} sizes="100vw" priority /></div>
          </div>
        )}
        {photo && (
          <div className="absolute inset-y-0 right-0 w-full lg:w-[70%]">
            <div className="absolute -inset-4" data-depth="-14"><Photo asset={photo} sizes="(min-width: 1024px) 70vw, 100vw" priority /></div>
            <div className="absolute inset-0 bg-linear-to-r from-obsidian via-transparent to-transparent" />
          </div>
        )}
        <div data-depth="26" className="absolute left-1/2 top-[7svh] aspect-square h-[min(62svh,125vw)] -translate-x-1/2 lg:left-[63%] lg:top-14 lg:h-[80svh]" style={{ opacity: photo ? 0.35 : 1 }}>
          <XMonolith className="h-full w-full overflow-visible" />
          {marks.map((m) => (
            <div key={m.name} className="label absolute hidden items-center gap-3 whitespace-nowrap lg:flex" style={{ left: m.x, top: m.y }}>
              <span aria-hidden="true" className="h-px w-16 bg-bronze" />
              <span>{m.name}<span className="block text-muted">{m.note}</span></span>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-obsidian via-obsidian/80 to-transparent lg:h-[55%] lg:via-obsidian/60" />
      </div>

      <div className="intro pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
        <svg viewBox="0 0 1000 1000" className="col-start-1 row-start-1 h-[50svh]">
          {strokes.map((d) => <path key={d} d={d} pathLength={1} className="intro-draw" stroke="#c5a46d" strokeWidth="3" fill="none" />)}
        </svg>
        <span className="intro-word display col-start-1 row-start-1 whitespace-nowrap text-[clamp(1.6rem,6vw,5rem)]">XFrame Athletics</span>
      </div>

      <div className="wrap relative pb-8 lg:pb-12">
        <h1 id="hero-title" className="display text-[clamp(2.7rem,min(10.6vw,19svh),11rem)]">
          <span className="line hero-line"><span style={{ animationDelay: "1.35s" }}>Build the frame. </span></span>
          <span className="line hero-line"><span style={{ animationDelay: "1.45s" }}>Define the standard.</span></span>
        </h1>
        <div className="mt-6 flex flex-col gap-6 lg:mt-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="hero-in max-w-sm text-lg leading-snug" style={{ animationDelay: "1.75s" }}>Strength. Aesthetics. Intentional Physique Development.</p>
          {stats.length > 0 && (
            <dl className="hero-in flex gap-8" style={{ animationDelay: "1.9s" }}>
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="label text-muted">{s.label}</dt><dd className="display text-4xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="hero-in flex flex-col items-start gap-x-8 gap-y-2 sm:flex-row sm:items-center" style={{ animationDelay: "2.05s" }}>
            <AssessmentLink>Find your perfect fitness plan</AssessmentLink>
            <a href="#how" className="link">Explore the method</a>
          </div>
        </div>
      </div>
    </section>
  );
}
