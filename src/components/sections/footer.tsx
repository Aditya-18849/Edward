import Link from "next/link";
import { demoContact } from "@/content/demo";
import { consultationLabel, nav, site } from "@/content/site";
import { XMark } from "../ui/x-frame";

export function Footer() {
  const link = "inline-flex min-h-11 items-center transition-colors hover:text-bronze";
  const out = { target: "_blank", rel: "noopener noreferrer", className: link };
  return (
    <footer className="border-t border-graphite">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="display flex items-center gap-3 text-2xl"><XMark className="h-7 w-7 text-bronze" />XFrame Athletics</p>
          <p className="mt-3 text-muted">{site.coach}</p>
        </div>
        <nav aria-label="Footer"><ul>{nav.map((n) => <li key={n.href}><a className={link} href={n.href}>{n.label}</a></li>)}</ul></nav>
        <ul>
          <li><a {...out} href={site.instagram.url}>{site.instagram.handle}</a></li>
          <li><a {...out} href={site.brandInstagram.url}>{site.brandInstagram.handle}</a></li>
          <li><a {...out} href={site.calendly}>{consultationLabel}</a></li>
        </ul>
        <ul>
          {site.contactEmail && <li><a className={link} href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></li>}
          {site.contactPhone && <li><a className={link} href={`tel:${site.contactPhone.replace(/[^+\d]/g, "")}`}>{site.contactPhone}</a></li>}
          {!site.contactEmail && !site.contactPhone && site.demo && demoContact.map((c) => <li key={c} className="flex min-h-11 items-center text-muted">{c} (sample)</li>)}
          <li><Link className={link} href="/privacy">Privacy policy</Link></li>
        </ul>
      </div>
      <p className="wrap pb-8 text-sm text-muted">© {new Date().getFullYear()} XFrame Athletics. All rights reserved.{site.demo && " Demo website: client results, reviews and contact details are invented samples. People pictured are stock models."}</p>
    </footer>
  );
}
