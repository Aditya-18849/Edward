/** Shared by the quiz, the API and the dashboard. Values must match the CHECK constraints in the migration. */
export const goals = {
  lose_fat: "Lose body fat",
  build_muscle: "Build muscle",
  improve_physique: "Improve overall physique",
  recomposition: "Body recomposition",
  improve_strength: "Improve strength",
} as const;
export const levels = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;
export const activities = {
  sedentary: "Mostly sedentary",
  light: "Lightly active",
  moderate: "Moderately active",
  high: "Highly active",
} as const;
export const availabilities = { "1-2": "1–2 days", "3-4": "3–4 days", "5-6": "5–6 days", daily: "Daily" } as const;
export const challengeOptions = {
  time: "Lack of time",
  inconsistency: "Inconsistent workouts",
  nutrition: "Nutrition difficulties",
  no_progress: "Lack of visible progress",
  no_guidance: "Lack of guidance",
  other: "Other",
} as const;
export const timelines = {
  immediately: "Immediately",
  "2_weeks": "Within 2 weeks",
  "1_month": "Within a month",
  exploring: "Just exploring",
} as const;

export const limits = {
  age: { min: 18, max: 100, label: "Age", unit: "years" },
  height: { min: 120, max: 230, label: "Height", unit: "cm" },
  weight: { min: 30, max: 300, label: "Weight", unit: "kg" },
} as const;
export type Metric = keyof typeof limits;
export type Metrics = Record<Metric, string>;

/** Returns an error message, or null when the value is usable. */
export function metricError(key: Metric, raw: string): string | null {
  const { min, max, label, unit } = limits[key];
  const value = raw.trim().replace(",", ".");
  if (!value) return `Enter your ${label.toLowerCase()}.`;
  if (!/^\d+(\.\d+)?$/.test(value)) return `${label} must be a number.`;
  const n = Number(value);
  if (key === "age" && !Number.isInteger(n)) return "Enter your age in whole years.";
  if (key === "age" && n < min) return "This is for adults aged 18 and over.";
  if (n < min || n > max) return `Enter a ${label.toLowerCase()} between ${min} and ${max} ${unit}.`;
  return null;
}
export const metricValue = (raw: string) => Math.round(Number(raw.trim().replace(",", ".")) * 10) / 10;

export type Answers = {
  goal: keyof typeof goals | "";
  level: keyof typeof levels | "";
  metrics: Metrics;
  activity: keyof typeof activities | "";
  availability: keyof typeof availabilities | "";
  challenges: (keyof typeof challengeOptions)[];
  timeline: keyof typeof timelines | "";
};

/** A plain restatement of the visitor's answers. It makes no recommendation and gives no medical advice. */
export function summarise(a: Answers): string {
  if (!a.goal || !a.level || !a.activity || !a.availability || !a.timeline) return "";
  const goal = { lose_fat: "lose body fat", build_muscle: "build muscle", improve_physique: "improve your overall physique", recomposition: "recompose your body", improve_strength: "get stronger" }[a.goal];
  const days = a.availability === "daily" ? "every day" : `${availabilities[a.availability].replace(" days", "")} days a week`;
  const start = { immediately: "You are ready to start immediately.", "2_weeks": "You want to start within two weeks.", "1_month": "You want to start within a month.", exploring: "You are exploring your options for now." }[a.timeline];
  const named = a.challenges.filter((c) => c !== "other").map((c) => challengeOptions[c].toLowerCase());
  const list = named.length > 1 ? `${named.slice(0, -1).join(", ")} and ${named.at(-1)}` : named[0];
  const held = list ? `What has been holding you back: ${list}.` : "You have a challenge to talk through with Edward.";
  const level = a.level === "beginner" ? "a beginner" : a.level === "intermediate" ? "an intermediate lifter" : "an advanced lifter";
  return `You are ${level} who wants to ${goal}. Your days are ${activities[a.activity].toLowerCase()} and you can train ${days}. ${held} ${start}`;
}
