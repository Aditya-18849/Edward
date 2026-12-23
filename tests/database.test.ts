import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { activities, availabilities, challengeOptions, goals, levels, timelines } from "@/lib/assessment";
import { as, createDb } from "./db.mjs";
import { validLead } from "./fixtures";

/* eslint-disable @typescript-eslint/no-explicit-any */
let db: any;
const coach = randomUUID(), stranger = randomUUID();
const submit = (over: object = {}, ip = "ip", role = "service_role") =>
  as(db, role, null, async (t: any) => (await t.query("select public.submit_lead($1, $2) v", [JSON.stringify({ ...validLead(), ...over }), ip])).rows[0].v);
const denied = (p: Promise<unknown>) => expect(p).rejects.toMatchObject({ code: "42501" });
const q = (role: string, uid: string | null, sql: string, args: unknown[] = []) => as(db, role, uid, (t: any) => t.query(sql, args));

beforeAll(async () => {
  db = await createDb();
  await db.query("insert into auth.users values ($1,'c'),($2,'s')", [coach, stranger]);
  await db.query("insert into public.coaches (user_id) values ($1)", [coach]);
});

beforeEach(() => db.exec("truncate public.leads, public.lead_rate_limits"));

describe("access", () => {
  it("gives the public nothing", async () => {
    await submit();
    await denied(q("anon", null, "select * from public.leads"));
    await denied(q("anon", null, "insert into public.leads (full_name) values ('x')"));
    await denied(q("anon", null, "select * from public.coaches"));
    await denied(q("anon", null, "select * from public.lead_rate_limits"));
    await denied(q("anon", null, "select public.lead_status_counts()"));
    await denied(submit({}, "ip", "anon"));
  });
  it("gives a signed-in non-coach nothing", async () => {
    await submit();
    expect((await q("authenticated", stranger, "select * from public.leads")).rows).toHaveLength(0);
    expect((await q("authenticated", stranger, "select * from public.lead_status_counts()")).rows).toHaveLength(0);
    expect((await q("authenticated", stranger, "update public.leads set lead_status = 'converted' returning id")).rows).toHaveLength(0);
    await denied(q("authenticated", stranger, "insert into public.coaches (user_id) values ($1)", [stranger]));
    await denied(submit({}, "ip", "authenticated"));
  });
  it("lets a coach read, set status and write notes, and nothing more", async () => {
    await submit();
    expect((await q("authenticated", coach, "select * from public.leads")).rows).toHaveLength(1);
    expect((await q("authenticated", coach, "update public.leads set lead_status = 'contacted', internal_notes = 'n' returning lead_status, updated_at >= created_at ok")).rows[0]).toEqual({ lead_status: "contacted", ok: true });
    await denied(q("authenticated", coach, "update public.leads set email = 'x@y.zz'"));
    await denied(q("authenticated", coach, "delete from public.leads"));
    await denied(q("authenticated", coach, "select * from public.coaches"));
  });
});

describe("submissions", () => {
  it("stores consent and defaults", async () => {
    expect(await submit()).toBe("created");
    const [l] = (await db.query("select * from public.leads")).rows;
    expect(l).toMatchObject({ lead_status: "new", privacy_consent: true, privacy_policy_version: "test", additional_message: null, weight_kg: "82.5" });
    expect(l.consent_timestamp).toBeInstanceOf(Date);
  });
  it("keeps one record for a retry or an identical resubmission", async () => {
    const submission_id = randomUUID();
    expect([await submit({ submission_id }), await submit({ submission_id }), await submit()]).toEqual(["created", "duplicate", "duplicate"]);
    expect((await db.query("select count(*)::int n from public.leads")).rows[0].n).toBe(1);
  });
  it("limits one address to five an hour and one email to three a day", async () => {
    for (let i = 0; i < 5; i++) expect(await submit({ email: `p${i}@example.test` })).toBe("created");
    expect(await submit({ email: "p6@example.test" })).toBe("rate_limited");
    const seen = [];
    for (let i = 0; i < 4; i++) seen.push(await submit({ email: "same@example.test", additional_message: `m${i}` }, `ip${i}`));
    expect(seen).toEqual(["created", "created", "created", "rate_limited"]);
  });
  it.each([{ privacy_consent: false }, { age: 17 }, { email: "bad" }, { primary_goal: "x" }, { fitness_challenges: ["x"] }, { country_code: "44" }, { height_cm: 90 }])(
    "refuses %j even from the server", async (bad) => { await expect(submit(bad)).rejects.toMatchObject({ code: "23514" }); });
  it("accepts every option the quiz offers", async () => {
    const sets = { primary_goal: goals, fitness_level: levels, activity_level: activities, weekly_workout_availability: availabilities, preferred_start_timeline: timelines };
    let n = 0;
    for (const [col, options] of Object.entries(sets)) for (const v of Object.keys(options)) { n++; expect(await submit({ [col]: v, email: `o${n}@example.test` }, `o${n}`)).toBe("created"); }
    expect(await submit({ fitness_challenges: Object.keys(challengeOptions), email: "all@example.test" }, "all")).toBe("created");
  });
});
