import { demoPortrait } from "@/content/demo";
import { about, edward, site, stock } from "@/content/site";
import { Headline } from "../ui/headline";
import { Photo } from "../ui/photo";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-coal">
      <div className="grid lg:grid-cols-12">
        <div data-reveal="mask" className="relative min-h-[110vw] sm:min-h-[80vw] lg:col-span-5 lg:min-h-[56rem]">
          <Photo asset={edward.portrait ?? (site.demo ? demoPortrait : stock.portrait)} sizes="(min-width: 1024px) 42vw, 100vw" />
          <div className="absolute inset-0 bg-linear-to-t from-coal via-transparent to-transparent" />
          {!edward.portrait && site.demo && <p className="label absolute left-5 top-5 bg-obsidian px-3 py-2">Illustration, not Edward</p>}
        </div>
        <div className="relative px-5 pb-20 lg:col-span-7 lg:flex lg:flex-col lg:justify-center lg:py-28 lg:pl-0 lg:pr-[4vw]">
          {/* The headline crosses the portrait's edge */}
          <Headline id="about-title" lines={["Built through discipline.", "Guided by intention."]} className="relative -mt-8 lg:-ml-24 lg:mt-0 lg:!text-[clamp(3rem,5.4vw,5.5rem)]" />
          <div className="mt-10 lg:pl-16">
            <ul className="label flex flex-wrap gap-x-6 gap-y-2 text-base text-bronze" data-reveal="stagger">{about.designations.map((d) => <li key={d}>{d}</li>)}</ul>
            <div className="mt-8 max-w-xl space-y-5 text-lg" data-reveal="stagger">
              {about.biography.map((p) => <p key={p}>{p}</p>)}
              {about.journey && <p>{about.journey}</p>}
            </div>
            <div className="mt-10 max-w-xl border-t border-ash pt-8" data-reveal>
              <h3 className="display text-3xl">{about.philosophy.title}</h3>
              <p className="mt-3 text-lg">{about.philosophy.text}</p>
            </div>
            <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="link mt-8">Follow {site.instagram.handle} on Instagram</a>
          </div>
        </div>
      </div>
    </section>
  );
}
