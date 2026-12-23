import Link from "next/link";
import { goals } from "@/lib/assessment";
import { formatDate, statuses, type LeadRow, type Status } from "@/lib/leads";
import { requireCoach } from "@/lib/supabase/server";
import { SelectAll } from "@/components/dashboard/select-all";

const PAGE = 25;
type Params = { q?: string; goal?: string; status?: string; sort?: string; page?: string };

export default async function Dashboard({ searchParams }: { searchParams: Promise<Params> }) {
  const { db } = await requireCoach();
  const raw = await searchParams;
  const one = (v: unknown) => (typeof v === "string" ? v : "");
  const q = one(raw.q).trim().slice(0, 100);
  const goal = one(raw.goal) in goals ? one(raw.goal) : "";
  const status = one(raw.status) in statuses ? one(raw.status) : "";
  const oldest = raw.sort === "oldest";
  const page = Math.min(10000, Math.max(1, Math.floor(Number(one(raw.page))) || 1));

  let query = db.from("leads").select("id,full_name,email,country_code,whatsapp_number,primary_goal,lead_status,created_at", { count: "exact" });
  if (q) query = query.ilike("full_name", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (goal) query = query.eq("primary_goal", goal);
  if (status) query = query.eq("lead_status", status);
  const [list, counts] = await Promise.all([
    query.order("created_at", { ascending: oldest }).range((page - 1) * PAGE, page * PAGE - 1),
    db.rpc("lead_status_counts"),
  ]);
  // PGRST103 only means the page number is past the end.
  if (counts.error || (list.error && list.error.code !== "PGRST103")) throw new Error("Could not load leads");

  const leads = (list.data ?? []) as Pick<LeadRow, "id" | "full_name" | "email" | "country_code" | "whatsapp_number" | "primary_goal" | "lead_status" | "created_at">[];
  const by = Object.fromEntries((counts.data as { status: Status; total: number }[]).map((c) => [c.status, Number(c.total)]));
  const total = Object.values(by).reduce((a, b) => a + b, 0);
  const tiles = [["Total enquiries", total], ["New", by.new ?? 0], ["Contacted", by.contacted ?? 0], ["Consultation booked", by.consultation_booked ?? 0], ["Converted", by.converted ?? 0]] as const;
  const pages = Math.max(1, Math.ceil((list.count ?? 0) / PAGE));
  const to = (p: number) => `/dashboard?${new URLSearchParams({ ...(q && { q }), ...(goal && { goal }), ...(status && { status }), ...(oldest && { sort: "oldest" }), page: String(p) })}`;
  const filtered = Boolean(q || goal || status);

  return (
    <>
      <h1 className="sr-only">Leads</h1>
      <dl className="grid grid-cols-2 border-l border-t border-graphite sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end border-b border-r border-graphite p-5"><dt className="text-sm text-muted">{label}</dt><dd className="display text-5xl">{value}</dd></div>
        ))}
      </dl>

      <form className="mt-8 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search">
        <div><label htmlFor="q" className="mb-1 block text-sm">Name</label><input id="q" name="q" type="search" defaultValue={q} className="field" /></div>
        <div><label htmlFor="goal" className="mb-1 block text-sm">Goal</label><select id="goal" name="goal" defaultValue={goal} className="field"><option value="">All goals</option>{Object.entries(goals).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label htmlFor="status" className="mb-1 block text-sm">Status</label><select id="status" name="status" defaultValue={status} className="field"><option value="">All statuses</option>{Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label htmlFor="sort" className="mb-1 block text-sm">Submitted</label><select id="sort" name="sort" defaultValue={oldest ? "oldest" : "newest"} className="field"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
        <button className="btn min-h-[3.25rem]">Apply</button>
      </form>

      {leads.length === 0 ? (
        <div className="mt-10 border border-graphite p-10 text-center">
          <p className="text-lg">{filtered || page > 1 ? "No leads match." : "No enquiries yet. Completed assessments appear here."}</p>
          {(filtered || page > 1) && <Link href="/dashboard" className="link">Clear filters</Link>}
        </div>
      ) : (
        <form method="post" action="/dashboard/export" className="mt-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-4"><SelectAll /><button className="link">Export selected as CSV</button></div>
          <div className="overflow-x-auto border border-graphite">
            <table className="w-full min-w-[52rem] text-left">
              <thead className="text-sm text-muted"><tr className="border-b border-graphite">{["Select", "Name", "Contact", "Goal", "Status", "Submitted"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id} className="border-b border-graphite last:border-0 hover:bg-coal">
                    <td className="px-4"><label className="grid h-11 w-11 place-items-center"><input type="checkbox" name="id" value={l.id} aria-label={`Select ${l.full_name}`} className="h-5 w-5 accent-bronze" /></label></td>
                    <td className="max-w-60 px-4"><Link href={`/dashboard/leads/${l.id}`} className="inline-flex min-h-11 items-center font-semibold underline decoration-bronze underline-offset-4 [overflow-wrap:anywhere]">{l.full_name}</Link></td>
                    <td className="px-4 py-2 text-sm [overflow-wrap:anywhere]">{l.email}<br />{l.country_code} {l.whatsapp_number}</td>
                    <td className="px-4">{goals[l.primary_goal]}</td>
                    <td className={`px-4 ${l.lead_status === "new" ? "font-semibold text-bronze" : ""}`}>{statuses[l.lead_status]}</td>
                    <td className="whitespace-nowrap px-4 text-sm">{formatDate(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </form>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center gap-6">
          {page > 1 && <Link className="link" href={to(page - 1)}>Previous</Link>}<span className="text-muted">Page {page} of {pages}</span>{page < pages && <Link className="link" href={to(page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
