import { z } from "zod";
import { activities, availabilities, challengeOptions, goals, levels, limits, timelines } from "./assessment";

/** Used by the API on every submission, and loaded by the quiz only when someone sends it. */
const keys = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

// Control characters have no place in any of these fields; newlines are allowed in the message only.
const clean = (s: string) => s.replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, " ");
const line = (s: string) => clean(s).replace(/\s+/g, " ").trim();

export const contactSchema = z.object({
  full_name: z.string().max(200).transform(line).pipe(
    z.string().min(2, "Enter your full name.").max(100, "Use 100 characters or fewer."),
  ),
  email: z.string().max(300).transform((s) => s.trim().toLowerCase()).pipe(
    z.email("Enter a valid email address, such as name@example.com.").max(254),
  ),
  country_code: z.string().regex(/^\+[1-9]\d{0,3}$/, "Choose your country code."),
  whatsapp_number: z.string().max(40)
    .refine((s) => /^[\d\s().-]*$/.test(s), "Use digits only, without the country code.")
    .transform((s) => s.replace(/\D/g, "").replace(/^0+/, ""))
    .pipe(z.string().regex(/^\d{5,14}$/, "Enter a valid WhatsApp number, without the country code.")),
  additional_message: z.string().max(1000, "Use 1,000 characters or fewer.").transform((s) => clean(s).trim()).default(""),
  privacy_consent: z.literal(true, "Please confirm your consent to continue."),
});

const decimal = (key: "height" | "weight") =>
  z.number().min(limits[key].min).max(limits[key].max).transform((n) => Math.round(n * 10) / 10);

export const leadSchema = contactSchema
  .extend({
    submission_id: z.uuid(),
    age: z.number().int().min(limits.age.min).max(limits.age.max),
    height_cm: decimal("height"),
    weight_kg: decimal("weight"),
    primary_goal: z.enum(keys(goals)),
    fitness_level: z.enum(keys(levels)),
    activity_level: z.enum(keys(activities)),
    weekly_workout_availability: z.enum(keys(availabilities)),
    fitness_challenges: z.array(z.enum(keys(challengeOptions))).min(1).max(6),
    preferred_start_timeline: z.enum(keys(timelines)),
    privacy_policy_version: z.string().min(1).max(40),
  })
  .refine((l) => l.country_code.length - 1 + l.whatsapp_number.length <= 15, {
    path: ["whatsapp_number"],
    message: "That number is too long. Check the country code.",
  });
export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;
