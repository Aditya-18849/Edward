"use client";
import { startTransition, useActionState, useState } from "react";
import { updateLead, type SaveState } from "@/app/dashboard/leads/[id]/actions";
import { statuses, type Status } from "@/lib/leads";

export function LeadEditor({ id, status, notes }: { id: string; status: Status; notes: string }) {
  // Controlled, and submitted by hand: React resets a form after its `action` runs, which would show a stale status.
  const [values, setValues] = useState({ status, notes });
  const [state, action, pending] = useActionState<SaveState, FormData>(updateLead.bind(null, id), { ok: true, message: "" });
  return (
    <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="grid gap-5">
      <div><label htmlFor="lead-status" className="mb-2 block font-semibold">Status</label>
        <select id="lead-status" name="status" className="field" value={values.status} onChange={(e) => setValues({ ...values, status: e.target.value as Status })}>{Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div><label htmlFor="notes" className="mb-2 block font-semibold">Coach notes <span className="font-normal text-muted">(only coaches see these)</span></label>
        <textarea id="notes" name="notes" rows={8} maxLength={10000} className="field" value={values.notes} onChange={(e) => setValues({ ...values, notes: e.target.value })} /></div>
      <div className="flex items-center gap-5"><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save changes"}</button><p role="status" className={state.ok ? "text-bronze" : "text-alert"}>{!pending && state.message}</p></div>
    </form>
  );
}
