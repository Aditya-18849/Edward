import type { Metadata } from "next";
import Link from "next/link";
import { requireCoach } from "@/lib/supabase/server";
import { XMark } from "@/components/ui/x-frame";
import { signOut } from "../login/actions";

export const metadata: Metadata = { title: "Leads", robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { email } = await requireCoach();
  return (
    <>
      <header className="border-b border-graphite">
        <div className="wrap flex min-h-16 flex-wrap items-center justify-between gap-x-6">
          <Link href="/dashboard" className="display flex min-h-11 items-center gap-3 text-lg"><XMark className="h-6 w-6 text-bronze" />XFrame leads</Link>
          <form action={signOut} className="flex items-center gap-5"><span className="hidden text-sm text-muted sm:block">{email}</span><button className="link">Sign out</button></form>
        </div>
      </header>
      <main className="wrap py-10">{children}</main>
    </>
  );
}
