import type { Asset, Testimonial, Transformation } from "./site";

/**
 * INVENTED SAMPLE CONTENT, shown only while `site.demo` is true and always labelled as a sample.
 * None of these people exist. Photographs are licensed stock of anonymous models, faces turned away.
 * Each before/after pair shows two different men, and the page says so. Do not remove that label while these are in use.
 */
const pair = (id: string, stage: "before" | "after"): Asset => ({
  src: `/media/pair-${id}-${stage}.jpg`, alt: `Stock model seen from behind, sample "${stage}" photo`, width: 1500, height: 1200,
});

export const demoPortrait: Asset = { src: "/media/people-portrait.jpg", alt: "Man in a dark gym, seen from behind (stock model)", width: 1400, height: 2100, position: "50% 60%" };

export const demoTransformations: Transformation[] = [
  {
    id: "marcus", displayName: "Marcus T.", duration: "20 weeks",
    before: pair("marcus", "before"), after: pair("marcus", "after"),
    outcome: "A desk-based project manager who had not trained in three years. Four sessions a week, with the waist brought down before size was added.",
    measurements: [{ label: "Weight", before: "84 kg", after: "80 kg" }, { label: "Waist", before: "92 cm", after: "82 cm" }, { label: "Shoulders", before: "117 cm", after: "123 cm" }],
  },
  {
    id: "daniel", displayName: "Daniel R.", duration: "32 weeks",
    before: pair("daniel", "before"), after: pair("daniel", "after"),
    outcome: "Trained hard for years without a plan. Structured progression put size on his shoulders and back while his waist held.",
    measurements: [{ label: "Weight", before: "69 kg", after: "77 kg" }, { label: "Waist", before: "79 cm", after: "80 cm" }, { label: "Shoulders", before: "112 cm", after: "122 cm" }],
  },
  {
    id: "andre", displayName: "Andre K.", duration: "26 weeks",
    before: pair("andre", "before"), after: pair("andre", "after"),
    outcome: "An experienced lifter stuck at the same shape. His scale weight barely moved, but his proportions did.",
    measurements: [{ label: "Weight", before: "82 kg", after: "83 kg" }, { label: "Waist", before: "87 cm", after: "81 cm" }, { label: "Shoulders", before: "118 cm", after: "125 cm" }],
  },
];

const luis: Asset = { src: "/media/people-luis.jpg", alt: "Stock model seen from behind", width: 1200, height: 800, position: "48% 50%" };

export const demoTestimonials: Testimonial[] = [
  { id: "d1", name: "Marcus T.", photo: pair("marcus", "after"), quote: "I stopped guessing. Every session had a reason, and by week eight my shirts fit differently.", rating: 5 },
  { id: "d2", name: "Daniel R.", photo: pair("daniel", "after"), quote: "I had trained for six years without a plan. Having one changed my shoulders more than all six put together.", rating: 5 },
  { id: "d3", name: "Andre K.", photo: pair("andre", "after"), quote: "The scale hardly moved, and I nearly panicked. Then I saw the photos side by side.", rating: 4 },
  { id: "d4", name: "Luis M.", photo: luis, quote: "Two kids and a night shift. Three days a week was enough once the three days made sense.", rating: 5 },
];

/** Reserved for examples: neither can reach a real person. */
export const demoContact = ["hello@xframe.example", "+1 202 555 0142"];
