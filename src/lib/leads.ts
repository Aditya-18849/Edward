import type { activities, availabilities, challengeOptions, goals, levels, timelines } from "./assessment";

export const statuses = {
  new: "New",
  reviewed: "Reviewed",
  contacted: "Contacted",
  consultation_booked: "Consultation booked",
  converted: "Converted",
  not_interested: "Not interested",
} as const;
export type Status = keyof typeof statuses;

export type LeadRow = {
  id: string; submission_id: string; full_name: string; email: string; whatsapp_number: string; country_code: string;
  age: number; height_cm: number; weight_kg: number;
  primary_goal: keyof typeof goals; fitness_level: keyof typeof levels; activity_level: keyof typeof activities;
  weekly_workout_availability: keyof typeof availabilities; fitness_challenges: (keyof typeof challengeOptions)[];
  preferred_start_timeline: keyof typeof timelines; additional_message: string | null;
  privacy_consent: boolean; privacy_policy_version: string; consent_timestamp: string;
  lead_status: Status; internal_notes: string; created_at: string; updated_at: string;
};
export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";
