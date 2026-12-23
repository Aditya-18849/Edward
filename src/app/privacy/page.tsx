import type { Metadata } from "next";
import { Footer } from "@/components/sections/footer";
import { Header } from "@/components/sections/header";
import { privacy, site } from "@/content/site";

export const metadata: Metadata = { title: "Privacy policy" };

/** DRAFT for Edward to have reviewed. It describes what the code does; the legal position is his to confirm. */
export default function Privacy() {
  const h = "display mt-12 text-3xl";
  return (
    <>
      <Header />
      <main className="wrap pb-24 pt-32 lg:pt-44">
        <h1 className="display h2">Privacy policy</h1>
        <div className="mt-8 max-w-2xl space-y-4 text-lg">
          <p className="text-muted">Version {privacy.version}</p>
          <p>This policy covers the information {site.coach} of XFrame Athletics receives through this website.</p>
          <h2 className={h}>What is collected</h2>
          <p>When you send a fitness assessment: your name, email address, WhatsApp number and country code, age, height, weight, fitness goal, fitness level, activity level, training availability, challenges, preferred start and any message you add. The time of your consent and the policy version you agreed to are recorded with it.</p>
          <p>The BMI calculator runs on your device. What you enter there is not sent unless you carry it into the assessment and submit it.</p>
          <h2 className={h}>How it is used</h2>
          <p>To review your coaching enquiry and contact you about your fitness assessment. It is processed because you give your consent. It is not sold, and it is not used for automated decisions about you.</p>
          <h2 className={h}>Where it is kept</h2>
          <p>Enquiries are stored in a database hosted by Supabase. Only authorised XFrame Athletics accounts can read them. To limit spam, a scrambled code derived from your internet address is kept for about a day. The address itself is not stored with your enquiry.</p>
          <p>Your multiple-choice answers are held in your browser tab while you complete the assessment, and are cleared when you send it or close the tab. The site sets no advertising or analytics cookies.</p>
          <h2 className={h}>Other services</h2>
          <p>Calendly and Instagram links open those companies&apos; own sites, where their privacy policies apply.</p>
          <h2 className={h}>Your choices</h2>
          <p>You can ask to see, correct or delete your information, or withdraw your consent, at any time.{" "}
            {site.contactEmail
              ? <>Email <a className="underline" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.</>
              : <>Message <a className="underline" href={site.instagram.url} target="_blank" rel="noopener noreferrer">{site.instagram.handle}</a> on Instagram.</>}
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
