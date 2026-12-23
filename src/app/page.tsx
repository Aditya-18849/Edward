import { ScrollEffects } from "@/components/scroll-effects";
import { About } from "@/components/sections/about";
import { Assessment } from "@/components/sections/assessment";
import { Bmi } from "@/components/sections/bmi";
import { Challenges } from "@/components/sections/challenges";
import { Closing } from "@/components/sections/closing";
import { Faq } from "@/components/sections/faq";
import { Footer } from "@/components/sections/footer";
import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Programs } from "@/components/sections/programs";
import { Testimonials } from "@/components/sections/testimonials";
import { Transformations } from "@/components/sections/transformations";

export default function Home() {
  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-bronze px-5 py-3 text-obsidian focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Transformations />
        <Challenges />
        <Bmi />
        <About />
        <Programs />
        <Assessment />
        <HowItWorks />
        <Testimonials />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <ScrollEffects />
    </>
  );
}
