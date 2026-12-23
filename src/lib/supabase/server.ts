import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { authEnv } from "./env";

/** Acts as the signed-in user. Row Level Security applies to everything it does. */
export async function userClient() {
  // Read cookies first: it keeps every caller dynamic, even when built without credentials.
  const store = await cookies();
  if (!authEnv) return null;
  const secure = (await headers()).get("x-forwarded-proto") === "https";
  return createServerClient(authEnv.url, authEnv.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure, path: "/" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies. proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/** The signed-in coach, or null. Verified with the auth server on every request, not read from the cookie. */
export const getCoach = cache(async () => {
  const db = await userClient();
  if (!db) return null;
  const { data } = await db.auth.getUser();
  if (!data.user) return null;
  const { data: isCoach } = await db.rpc("is_coach");
  return isCoach === true ? { db, email: data.user.email ?? "" } : null;
});

export async function requireCoach() {
  const coach = await getCoach();
  if (!coach) redirect("/login");
  return coach;
}
