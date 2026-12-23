import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCoach } from "@/lib/supabase/server";
import { XMark } from "@/components/ui/x-frame";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Coach sign in", robots: { index: false } };

export default async function Login() {
  if (await getCoach()) redirect("/dashboard");
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center px-5 py-16">
      <XMark className="h-12 w-12 text-bronze" />
      <h1 className="display mt-6 text-5xl">Coach sign in</h1>
      <LoginForm />
    </main>
  );
}
