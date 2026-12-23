import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadEditor } from "@/components/dashboard/lead-editor";
import { activities, availabilities, challengeOptions, goals, levels, timelines } from "@/lib/assessment";
import { formatDate, statuses, UUID, type LeadRow } from "@/lib/leads";
import { requireCoach } from "@/lib/supabase/server";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { db } = await requireCoach();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data, error } = await db.from("leads").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error("Could not load lead");
  if (!data) notFound();
  const lead = data as LeadRow;
  const history = await db.from("leads").select("id,created_at,primary_goal,lead_status").eq("email", lead.email).order("created_at", { ascending: false }).limit(50);
  const past = (history.data ?? []) as Pick<LeadRow, "id" | "created_at" | "primary_goal" | "lead_status">[];

  const rows = [
    ["Primary goal", goals[lead.primary_goal]], ["Fitness level", levels[lead.fitness_level]], ["Age", lead.age],
    ["Height", `${lead.height_cm} cm`], ["Weight", `${lead.weight_kg} kg`], ["Daily activity", activities[lead.activity_level]],
    ["Weekly training", availabilities[lead.weekly_workout_availability]], ["Challenges", lead.fitness_challenges.map((c) => challengeOptions[c]).join(", ")],
    ["Preferred start", timelines[lead.preferred_start_timeline]], ["Message", lead.additional_message ?? "None"],
    ["Submitted", formatDate(lead.created_at)], ["Consent given", `${formatDate(lead.consent_timestamp)}, policy ${lead.privacy_policy_version}`],
  ];
  return (
    <>
      <Link href="/dashboard" className="link">Back to all leads</Link>
      <h1 className="display mt-4 text-5xl [overflow-wrap:anywhere] lg:text-6xl">{lead.full_name}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <a className="btn" href={`https://wa.me/${(lead.country_code + lead.whatsapp_number).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
        <a className="link [overflow-wrap:anywhere]" href={`mailto:${lead.email}`}>{lead.email}</a>
        <span>{lead.country_code} {lead.whatsapp_number}</span>
      </div>
      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="answers"><h2 id="answers" className="display text-3xl">Assessment</h2>
          <dl className="mt-5 divide-y divide-graphite border-y border-graphite">{rows.map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]"><dt className="text-muted">{k}</dt><dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{v}</dd></div>)}</dl>
        </section>
        <div className="space-y-12">
          <section aria-labelledby="manage"><h2 id="manage" className="display mb-5 text-3xl">Progress</h2><LeadEditor key={lead.id} id={lead.id} status={lead.lead_status} notes={lead.internal_notes} /></section>
          <section aria-labelledby="history"><h2 id="history" className="display text-3xl">Submission history</h2>
            <ul className="mt-5 divide-y divide-graphite border-y border-graphite">{past.map((p) => <li key={p.id} className="flex flex-wrap justify-between gap-x-4 py-3">{p.id === lead.id ? <b>{formatDate(p.created_at)} (this one)</b> : <Link className="underline" href={`/dashboard/leads/${p.id}`}>{formatDate(p.created_at)}</Link>}<span className="text-muted">{goals[p.primary_goal]}, {statuses[p.lead_status].toLowerCase()}</span></li>)}</ul>
          </section>
        </div>
      </div>
    </>
  );
}
