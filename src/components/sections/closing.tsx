import { edward, stock, consultationLabel, site } from "@/content/site";
import { AssessmentLink } from "../ui/assessment-link";
import { Headline } from "../ui/headline";
import { Photo } from "../ui/photo";
import { XMonolith } from "../ui/x-frame";

export function Closing() {
  return (
    <section data-monolith="close" aria-labelledby="closing-title" className="grain relative isolate flex min-h-svh items-end overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-20" style={{ background: "radial-gradient(65% 60% at 50% 38%, #34322d 0%, #151618 55%, #090a0b 85%)" }} />
      <div className="absolute inset-0 -z-20 opacity-50"><Photo asset={edward.closing ?? stock.closing} sizes="100vw" /></div>
      <div className="absolute left-1/2 top-1/2 -z-10 w-[max(105vw,42rem)] -translate-x-1/2 -translate-y-[58%]"><XMonolith className="h-auto w-full overflow-visible" /></div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-obsidian from-15% via-obsidian/75 via-50% to-obsidian/10" />
      <div className="wrap pb-20 pt-40 text-center lg:pb-28">
        <Headline id="closing-title" lines={["The frame", "doesn't build itself."]} className="!text-[clamp(2.6rem,9vw,9.5rem)]" />
        <p data-reveal className="mx-auto mt-6 max-w-xl text-lg">Start with a clear understanding of your goals. Take the first step with XFrame Athletics.</p>
        <div data-reveal className="mt-8 flex flex-col items-center justify-center gap-x-8 gap-y-3 sm:flex-row">
          <AssessmentLink>Find your perfect fitness plan</AssessmentLink>
          <a href={site.calendly} target="_blank" rel="noopener noreferrer" className="link">{consultationLabel}</a>
        </div>
      </div>
    </section>
  );
}
