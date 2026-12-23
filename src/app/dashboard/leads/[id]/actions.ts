"use server";
import { revalidatePath } from "next/cache";
import { statuses, UUID } from "@/lib/leads";
import { requireCoach } from "@/lib/supabase/server";

export type SaveState = { ok: boolean; message: string };

export async function updateLead(id: string, _: SaveState, form: FormData): Promise<SaveState> {
  const { db } = await requireCoach();
  const lead_status = String(form.get("status"));
  const internal_notes = String(form.get("notes") ?? "").replace(/\r\n/g, "\n");
  if (!UUID.test(id) || !(lead_status in statuses)) return { ok: false, message: "That change is not valid." };
  if (internal_notes.length > 10000) return { ok: false, message: "Keep notes under 10,000 characters." };
  // RLS turns a forbidden update into zero rows, so an empty result is a failure too.
  const { data, error } = await db.from("leads").update({ lead_status, internal_notes }).eq("id", id).select("id");
  if (error || !data?.length) return { ok: false, message: "The change was not saved. Try again." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Saved." };
}
