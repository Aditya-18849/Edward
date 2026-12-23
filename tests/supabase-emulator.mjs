/**
 * LOCAL TESTING ONLY. Speaks the small part of Supabase's HTTP API this app uses, in front of an
 * in-memory Postgres running the real migration with its real RLS policies. It is not Supabase:
 * run the checks in the README against your own project before launch.
 */
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { createDb, as } from "./db.mjs";

const PORT = Number(process.env.EMULATOR_PORT ?? 54321);
const SECRET = "local-secret-key";
const users = [
  { id: randomUUID(), email: "coach@example.test", password: "local-coach-password", coach: true },
  { id: randomUUID(), email: "member@example.test", password: "local-member-password", coach: false },
];
const db = await createDb();
for (const u of users) {
  await db.query("insert into auth.users values ($1, $2)", [u.id, u.email]);
  if (u.coach) await db.query("insert into public.coaches (user_id) values ($1)", [u.id]);
}

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const sessions = new Map();
const publicUser = (u) => ({ id: u.id, email: u.email, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" });
const newSession = (u) => {
  const expires_at = Math.floor(Date.now() / 1000) + 3600;
  const access_token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: u.id, exp: expires_at, role: "authenticated", jti: randomUUID() })}.${b64("local")}`;
  sessions.set(access_token, u);
  return { access_token, refresh_token: randomUUID(), token_type: "bearer", expires_in: 3600, expires_at, user: publicUser(u) };
};
const id = (s) => { if (!/^[a-z_]+$/.test(s)) throw new Error(`Unsupported identifier ${s}`); return `"${s}"`; };

function where(params, args) {
  const out = [];
  for (const [k, v] of params) {
    if (["select", "order", "offset", "limit", "columns"].includes(k)) continue;
    const [, op, value] = v.match(/^(eq|ilike|in)\.(.*)$/s) ?? [];
    if (op === "eq") out.push(`${id(k)}::text = $${args.push(value)}`);
    else if (op === "ilike") out.push(`${id(k)} ilike $${args.push(value.replaceAll("*", "%"))}`);
    else if (op === "in") out.push(`${id(k)}::text = any($${args.push(value.slice(1, -1).split(",").map((x) => x.replaceAll('"', "")))})`);
    else throw new Error(`Unsupported filter ${k}=${v}`);
  }
  return out.length ? ` where ${out.join(" and ")}` : "";
}

createServer(async (req, res) => {
  const send = (status, body, headers = {}) => { res.writeHead(status, { "Content-Type": "application/json", ...headers }); res.end(body === undefined ? "" : JSON.stringify(body)); };
  try {
    const url = new URL(req.url, "http://x");
    let text = ""; for await (const c of req) text += c;
    const body = text ? JSON.parse(text) : {};
    const token = req.headers.authorization?.replace("Bearer ", "");
    const user = sessions.get(token);

    if (url.pathname === "/auth/v1/token") {
      const u = users.find((x) => x.email === body.email && x.password === body.password);
      return u ? send(200, newSession(u)) : send(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
    }
    if (url.pathname === "/auth/v1/user") return user ? send(200, publicUser(user)) : send(403, { code: 403, error_code: "bad_jwt", msg: "invalid" });
    if (url.pathname === "/auth/v1/logout") { sessions.delete(token); return send(204); }

    const role = req.headers.apikey === SECRET ? "service_role" : user ? "authenticated" : "anon";
    const run = (fn) => as(db, role, user?.id, fn);
    const rpc = url.pathname.match(/^\/rest\/v1\/rpc\/([a-z_]+)$/)?.[1];
    if (rpc === "lead_status_counts") return send(200, (await run((t) => t.query("select * from public.lead_status_counts()"))).rows);
    if (rpc) {
      const keys = Object.keys(body), args = keys.map((k) => (typeof body[k] === "object" ? JSON.stringify(body[k]) : body[k]));
      const r = await run((t) => t.query(`select public.${id(rpc)}(${keys.map((k, i) => `${id(k)} => $${i + 1}`)}) as v`, args));
      return send(200, r.rows[0].v);
    }
    if (url.pathname === "/rest/v1/leads") {
      const cols = (url.searchParams.get("select") ?? "*").split(",").map((c) => (c === "*" ? c : id(c))).join(",");
      const args = [];
      let rows, count;
      if (req.method === "GET") {
        const w = where(url.searchParams, args);
        const [col, d] = (url.searchParams.get("order") ?? "").split(".");
        const tail = (col ? ` order by ${id(col)} ${d === "asc" ? "asc" : "desc"}` : "") + ` limit ${Number(url.searchParams.get("limit") ?? 1000)} offset ${Number(url.searchParams.get("offset") ?? 0)}`;
        await run(async (t) => { rows = (await t.query(`select ${cols} from public.leads${w}${tail}`, args)).rows; count = (await t.query(`select count(*)::int c from public.leads${w}`, args)).rows[0].c; });
      } else if (req.method === "PATCH") {
        const set = Object.keys(body).map((k) => `${id(k)} = $${args.push(body[k])}`).join(",");
        rows = (await run((t) => t.query(`update public.leads set ${set}${where(url.searchParams, args)} returning ${cols}`, args))).rows;
      } else return send(405, {});
      if (req.headers.accept?.includes("vnd.pgrst.object")) return rows.length === 1 ? send(200, rows[0]) : send(406, { code: "PGRST116", details: "The result contains 0 rows", message: "none" });
      return send(200, rows, { "Content-Range": `0-${rows.length}/${count ?? "*"}` });
    }
    send(404, { message: "not found" });
  } catch (e) {
    send(e.code === "42501" ? 403 : 400, { code: e.code, message: e.message });
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Emulator ready on http://127.0.0.1:${PORT}`));
