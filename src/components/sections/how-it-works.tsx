import { consultationLabel, site, steps } from "@/content/site";
import { Headline } from "../ui/headline";
import { Magnetic } from "../ui/magnetic";

const offsets = ["", "lg:mt-28", "lg:mt-56"];

export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className="band overflow-hidden bg-graphite">
      <div className="wrap">
        <Headline id="how-title" lines={["Your goal.", "Your plan.", "Your next level."]} />
        <div className="relative mt-14 lg:mt-6" data-draw-scope>
          <svg data-draw="0% 100% 0% 0%" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100" className="absolute inset-0 hidden h-full w-full lg:block">
            <path d="M0 2 100 74" stroke="#c5a46d" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
          </svg>
          <div data-draw="0% 0% 100% 0%" aria-hidden="true" className="absolute left-0 top-0 h-full w-0.5 bg-bronze lg:hidden" />
          <ol className="relative grid gap-12 pl-7 lg:grid-cols-3 lg:gap-10 lg:pl-0">
            {steps.map((s, i) => (
              <li key={s.title} data-reveal className={`lg:pt-28 ${offsets[i]}`}>
                <span className="display block text-7xl text-bronze lg:text-8xl">0{i + 1}</span>
                <h3 className="display mt-4 text-3xl lg:text-4xl">{s.title}</h3>
                <p className="mt-3 max-w-sm text-lg">{s.text}</p>
                {i === 1 && <div className="mt-6"><Magnetic><a href={site.calendly} target="_blank" rel="noopener noreferrer" className="btn">{consultationLabel}</a></Magnetic></div>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
