/**
 * CENTRAL CONTENT CONFIGURATION
 * Anything Edward has not verified is `null`, `false` or an empty list, and the site hides it.
 * Fill values in only once Edward has confirmed them.
 */

export type Asset = { src: string; alt: string; width: number; height: number; position?: string };

/**
 * Every photograph on the site. Put files in /public/media and describe them here.
 *
 * `edward` holds genuine photographs of Edward and stays null until he supplies them.
 * `stock` is licensed temporary imagery (Unsplash, sources in the README). People in it are
 * anonymous models with their faces turned away. Never caption one as Edward or as a real client.
 */
export const edward: Record<"hero" | "portrait" | "closing", Asset | null> = {
  // Example: { src: "/media/hero.jpg", alt: "Edward Perez, back double biceps pose", width: 2000, height: 2500, position: "50% 20%" }
  hero: null,
  portrait: null,
  closing: null,
};

const media = (file: string, width: number, height: number, alt = "", position?: string): Asset => ({ src: `/media/${file}.jpg`, alt, width, height, position });

export const stock: Record<"hero" | "portrait" | "closing", Asset> = {
  hero: media("atmosphere-barbell", 2200, 1650),
  portrait: media("atmosphere-gym", 1400, 2102),
  closing: media("closing-barbell", 2200, 1467, "", "50% 60%"),
};

/** Keyed by challenge id. */
export const challengeImages: Record<string, Asset> = {
  time: media("challenge-time", 1100, 1650, "", "50% 75%"),
  structure: media("challenge-structure", 1100, 972),
  nutrition: media("challenge-nutrition", 1100, 1601),
  progress: media("challenge-progress", 1100, 1951),
};

/** Keyed by program id. A program without a photograph shows its drawn X instead. */
export const programImages: Record<string, Asset | undefined> = {
  "weight-loss": media("people-pullup", 1300, 1950, "Man seen from behind at the top of a pull-up", "50% 12%"),
  "muscle-building": media("people-press", 1600, 1067, "Two hands pressing dumbbells overhead", "16% 50%"),
  recomposition: media("people-flex", 1800, 2580, "Man flexing his back and arms in low light", "50% 18%"),
  "workout-plans": media("people-plates", 1600, 1067, "Hands lifting a dumbbell from the rack", "62% 50%"),
  nutrition: media("challenge-nutrition", 1100, 1601, "Plated chicken and vegetables"),
};

export const site = {
  brand: "XFrame Athletics",
  coach: "Edward Perez",
  positioning: "Helping men build a dominant X-frame.",
  calendly: "https://calendly.com/edwardperez580/consultation",
  instagram: { handle: "@edward_mcmxcvii", url: "https://www.instagram.com/edward_mcmxcvii/" },
  brandInstagram: { handle: "@xframe.athletics", url: "https://www.instagram.com/xframe.athletics/" },

  /** Set to true only if Edward confirms that consultations are free. */
  consultationIsFree: false,

  /** Business contact details. Hidden while null. The privacy policy needs an email before launch. */
  contactEmail: null as string | null,
  contactPhone: null as string | null,

  /**
   * Demo mode fills missing material with the invented samples in `demo.ts`, labels them, and keeps the site out of
   * search engines. Real content always replaces the samples. Set to false before launch.
   */
  demo: true,

  /** Verified figures only. Entries with a null value are not rendered. */
  stats: [
    { label: "Years coaching", value: null },
    { label: "Clients coached", value: null },
    { label: "Transformations completed", value: null },
  ] as { label: string; value: string | null }[],
};

export const consultationLabel = site.consultationIsFree ? "Book a free consultation" : "Book a consultation";

export const privacy = {
  /** Change this whenever the policy text changes. It is stored with every enquiry. */
  version: "2026-12-23",
  consent:
    "I agree to the collection and processing of my information for the purpose of reviewing my coaching enquiry and contacting me about my fitness assessment.",
};

export const nav = [
  { href: "/#transformations", label: "Results" },
  { href: "/#about", label: "Edward" },
  { href: "/#programs", label: "Coaching" },
  { href: "/#how", label: "Method" },
  { href: "/#faq", label: "FAQ" },
];

export const about = {
  designations: ["NPC Bodybuilder", "Physique Coach", "CPT", "Founder, XFrame Athletics"],
  biography: [
    "Edward Perez is an NPC bodybuilder, physique coach and the founder of XFrame Athletics. His work has one focus: helping men build a dominant X-frame.",
    "The X-frame is the shape bodybuilding is built around. Broad shoulders and back, a controlled waist, and legs that carry the line to the floor.",
  ],
  philosophy: {
    title: "Training philosophy",
    text: "Strength, aesthetics and intentional physique development. Muscle is built where the frame needs it, and body fat is managed so the shape can be seen.",
  },
  /** Edward's own account of his bodybuilding journey. Hidden while null. */
  journey: null as string | null,
};

export type Transformation = {
  id: string;
  /** Client name, or an anonymous identifier such as "Client 014". */
  displayName: string;
  before: Asset;
  after: Asset;
  duration: string;
  outcome: string;
  measurements?: { label: string; before: string; after: string }[];
  testimonial?: string;
};
/** Real clients with written permission only. */
export const transformations: Transformation[] = [];

export type Testimonial = { id: string; name: string; quote: string; photo?: Asset; rating?: 1 | 2 | 3 | 4 | 5 };
/** Real quotes with permission only. */
export const testimonials: Testimonial[] = [];

export const challenges = [
  { id: "time", title: "No time", text: "Struggling to maintain consistency around work and daily commitments." },
  { id: "structure", title: "No structure", text: "Training without a clear plan or progression." },
  { id: "nutrition", title: "Nutrition confusion", text: "Finding it difficult to maintain a consistent eating routine." },
  { id: "progress", title: "No visible progress", text: "Putting in effort without understanding what needs to change." },
] as const;

export type Program = {
  id: string;
  title: string;
  text: string;
  audience: string;
  /** Quiz answer to preselect when the visitor starts from this program. */
  goal?: string;
  /** Unconfirmed programs are not shown. */
  confirmed: boolean;
};
export const programs: Program[] = [
  {
    id: "weight-loss",
    title: "Weight loss",
    text: "Body composition and fat-loss-focused coaching.",
    audience: "Men who want to reduce body fat and reveal the shape underneath.",
    goal: "lose_fat",
    confirmed: true,
  },
  {
    id: "muscle-building",
    title: "Muscle building",
    text: "Muscular development and strength-focused training.",
    audience: "Men who want more size and strength, placed with intent.",
    goal: "build_muscle",
    confirmed: true,
  },
  {
    id: "recomposition",
    title: "Body recomposition",
    text: "Improving body composition through appropriate training, and nutrition guidance where offered.",
    audience: "Men who want to change their shape, not just their scale weight.",
    goal: "recomposition",
    confirmed: true,
  },
  {
    id: "workout-plans",
    title: "Personalized workout plans",
    text: "Structured workout programming based on individual goals and requirements.",
    audience: "Men who will do the work and want a clear plan to follow.",
    confirmed: true,
  },
  {
    id: "nutrition",
    title: "Nutrition guidance",
    text: "Nutrition-related coaching.", // Replace with the exact service, then confirm.
    audience: "Men who need a consistent eating routine to support their training.",
    confirmed: false,
  },
];

export const steps = [
  { title: "Complete your assessment", text: "Share your fitness goals, current routine and challenges." },
  { title: "Book your consultation", text: "Discuss your requirements and coaching suitability with Edward." },
  { title: "Begin your coaching journey", text: "Move forward with the coaching arrangement agreed upon with Edward." },
];

/** Answers marked approved: false are not shown. These avoid any service detail Edward has not confirmed. */
export const faq: { q: string; a: string; approved: boolean }[] = [
  {
    q: "What is XFrame Athletics?",
    a: "XFrame Athletics is the coaching brand founded by Edward Perez, an NPC bodybuilder and physique coach. It focuses on muscle development, fat loss, strength and aesthetics for men who want to build an X-frame physique.",
    approved: true,
  },
  {
    q: "What is online personal training?",
    a: "Coaching delivered remotely rather than in person at a gym. How Edward structures his coaching, including check-ins and communication, is something to go through with him in your consultation.",
    approved: true,
  },
  {
    q: "Is coaching suitable for beginners?",
    a: "The assessment is open to beginner, intermediate and advanced lifters. Edward reviews your answers and talks through whether coaching is the right fit for you.",
    approved: true,
  },
  {
    q: "Can I train from home?",
    a: "Tell Edward where you train and what equipment you have in the message box at the end of the assessment. He can then tell you what is realistic for your goal.",
    approved: true,
  },
  {
    q: "How do I start my fitness assessment?",
    a: "Select any “Find your perfect fitness plan” button on this page. You answer seven short questions, review a summary, then add your contact details. Nothing is sent until you submit it.",
    approved: true,
  },
  {
    q: "How does the consultation process work?",
    a: "Choose a time on Edward's Calendly page. In the consultation you discuss your requirements and whether his coaching suits you. Any arrangement after that is agreed directly with Edward.",
    approved: true,
  },
  {
    q: "What information do I need before starting?",
    a: "Your age, height and weight, a rough idea of how active you are, how many days a week you can train, and what has been holding you back.",
    approved: true,
  },
  {
    q: "How can I contact Edward?",
    a: "Send the assessment, book a consultation through Calendly, or message him on Instagram at @edward_mcmxcvii.",
    approved: true,
  },
];
