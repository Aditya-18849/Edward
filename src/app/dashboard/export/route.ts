import { activities, availabilities, challengeOptions, goals, levels, timelines } from "@/lib/assessment";
import { toCsv } from "@/lib/csv";
import { statuses, UUID, type LeadRow } from "@/lib/leads";
import { getCoach } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return new Response("Forbidden", { status: 403 });
  const coach = await getCoach();
  if (!coach) return new Response("Not authorised", { status: 401 });

  const ids = (await request.formData()).getAll("id").map(String).filter((id) => UUID.test(id)).slice(0, 100);
  if (!ids.length) return new Response(null, { status: 303, headers: { Location: "/dashboard" } });
  const { data, error } = await coach.db.from("leads").select("*").in("id", ids).order("created_at", { ascending: false });
  if (error) return new Response("The export failed. Go back and try again.", { status: 502 });

  const csv = toCsv(
    ["Name", "Email", "WhatsApp", "Goal", "Level", "Age", "Height (cm)", "Weight (kg)", "Activity", "Availability", "Challenges", "Start", "Message", "Status", "Notes", "Submitted", "Consent given", "Policy version"],
    (data as LeadRow[]).map((l) => [
      l.full_name, l.email, `${l.country_code} ${l.whatsapp_number}`, goals[l.primary_goal], levels[l.fitness_level], l.age, l.height_cm, l.weight_kg,
      activities[l.activity_level], availabilities[l.weekly_workout_availability], l.fitness_challenges.map((c) => challengeOptions[c]), timelines[l.preferred_start_timeline],
      l.additional_message, statuses[l.lead_status], l.internal_notes, l.created_at, l.consent_timestamp, l.privacy_policy_version,
    ]),
  );
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename="xframe-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
