import { randomUUID } from "node:crypto";
export const validLead = () => ({
  submission_id: randomUUID() as string, full_name: "Test Person", email: "person@example.test", country_code: "+44", whatsapp_number: "7700900123",
  age: 30, height_cm: 180, weight_kg: 82.5, primary_goal: "build_muscle", fitness_level: "beginner", activity_level: "light",
  weekly_workout_availability: "3-4", fitness_challenges: ["time", "other"], preferred_start_timeline: "2_weeks",
  additional_message: "", privacy_consent: true as const, privacy_policy_version: "test",
});
