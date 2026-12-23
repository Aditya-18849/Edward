import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { leadSchema } from "@/lib/lead-schema";
import { leadEnv } from "@/lib/supabase/env";
import { privacy } from "@/content/site";

const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const MAX_BODY = 8_000;

export async function POST(request: Request) {
  // Browsers always send Origin on a cross-site POST, so a mismatch is another website.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== host)) return reply(403, { error: "forbidden" });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415, { error: "invalid" });

  const text = await request.text();
  if (text.length > MAX_BODY) return reply(413, { error: "invalid" });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply(400, { error: "invalid" });
  }
  if (!body || typeof body !== "object") return reply(400, { error: "invalid" });

  // Honeypot: people never see this field. Answer as if it worked so bots learn nothing.
  if ("company_website" in body && body.company_website) return reply(201, { ok: true });

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    return reply(422, { error: "invalid", fields });
  }
  if (parsed.data.privacy_policy_version !== privacy.version) return reply(409, { error: "policy_changed" });
  if (!leadEnv) return reply(503, { error: "not_configured" });

  // Trust only a header the host sets itself, since visitors can send any other. Netlify uses its own;
  // Vercel sets x-real-ip. On another host, make sure the proxy overwrites x-real-ip.
  const ip = (process.env.ON_NETLIFY && request.headers.get("x-nf-client-connection-ip")) || (request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim()) || "unknown";
  const ipHash = createHmac("sha256", leadEnv.hashSecret).update(ip).digest("hex");

  const db = createClient(leadEnv.url, leadEnv.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc("submit_lead", { p_lead: parsed.data, p_ip_hash: ipHash });
  if (error) {
    console.error("submit_lead failed", error.code); // The code only: messages can quote personal data.
    return reply(502, { error: "unavailable" });
  }
  if (data === "rate_limited") return reply(429, { error: "rate_limited" });
  return reply(201, { ok: true });
}
