"use server";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase/server";

export async function signIn(_: string, form: FormData): Promise<string> {
  const db = await userClient();
  if (!db) return "Sign-in is not configured yet. Add the Supabase settings first.";
  const { error } = await db.auth.signInWithPassword({ email: String(form.get("email") ?? "").trim(), password: String(form.get("password") ?? "") });
  if (error) {
    if (error.status === 429) return "Too many attempts. Wait a few minutes and try again.";
    return error.status === 400 ? "That email and password do not match." : "Sign-in is unavailable right now. Try again shortly.";
  }
  const { data: isCoach } = await db.rpc("is_coach");
  if (isCoach !== true) {
    await db.auth.signOut();
    return "This account does not have coach access.";
  }
  redirect("/dashboard");
}

export async function signOut() {
  const db = await userClient();
  await db?.auth.signOut();
  redirect("/login");
}
