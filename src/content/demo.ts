import type { Asset, Testimonial, Transformation } from "./site";

/**
 * INVENTED SAMPLE CONTENT, shown only while `site.demo` is true and always labelled as a sample.
 * None of these people exist. Photographs are licensed stock of anonymous models, faces turned away.
 * Before/after figures stay drawn: a pair of different men would be a faked result.
 */
const figure = (id: string, stage: "before" | "after", who: string): Asset => ({
  src: `/media/demo-${id}-${stage}.jpg`, alt: `Illustrated figure, ${who} ${stage} coaching (sample)`, width: 1500, height: 1200,
});

export const demoPortrait: Asset = { src: "/media/people-portrait.jpg", alt: "Man in a dark gym, seen from behind (stock model)", width: 1400, height: 2100, position: "50% 60%" };

export const demoTransformations: Transformation[] = [
  {
    id: "a", displayName: "Marcus T.", duration: "20 weeks",
    before: figure("a", "before", "Marcus"), after: figure("a", "after", "Marcus"),
    outcome: "A desk-based project manager who had not trained in three years. Four sessions a week, with the waist brought down before size was added.",
    measurements: [{ label: "Weight", before: "98 kg", after: "86 kg" }, { label: "Waist", before: "106 cm", after: "89 cm" }, { label: "Shoulders", before: "122 cm", after: "125 cm" }],
  },
  {
    id: "b", displayName: "Daniel R.", duration: "32 weeks",
    before: figure("b", "before", "Daniel"), after: figure("b", "after", "Daniel"),
    outcome: "Trained hard for years without a plan. Structured progression put size on his shoulders and back while his waist held.",
    measurements: [{ label: "Weight", before: "69 kg", after: "77 kg" }, { label: "Waist", before: "79 cm", after: "80 cm" }, { label: "Shoulders", before: "112 cm", after: "122 cm" }],
  },
  {
    id: "c", displayName: "Andre K.", duration: "26 weeks",
    before: figure("c", "before", "Andre"), after: figure("c", "after", "Andre"),
    outcome: "An experienced lifter stuck at the same shape. His scale weight barely moved, but his proportions did.",
    measurements: [{ label: "Weight", before: "91 kg", after: "89 kg" }, { label: "Waist", before: "95 cm", after: "86 cm" }, { label: "Shoulders", before: "124 cm", after: "130 cm" }],
  },
];

const model = (id: string, position: string): Asset => ({ src: `/media/people-${id}.jpg`, alt: "Stock model seen from behind", width: 1200, height: 800, position });

export const demoTestimonials: Testimonial[] = [
  { id: "d1", name: "Marcus T.", photo: model("marcus", "50% 50%"), quote: "I stopped guessing. Every session had a reason, and by week eight my shirts fit differently.", rating: 5 },
  { id: "d2", name: "Daniel R.", photo: model("daniel", "56% 50%"), quote: "I had trained for six years without a plan. Having one changed my shoulders more than all six put together.", rating: 5 },
  { id: "d3", name: "Andre K.", photo: model("andre", "42% 50%"), quote: "The scale hardly moved, and I nearly panicked. Then I saw the photos side by side.", rating: 4 },
  { id: "d4", name: "Luis M.", photo: model("luis", "48% 50%"), quote: "Two kids and a night shift. Three days a week was enough once the three days made sense.", rating: 5 },
];

/** Reserved for examples: neither can reach a real person. */
export const demoContact = ["hello@xframe.example", "+1 202 555 0142"];
