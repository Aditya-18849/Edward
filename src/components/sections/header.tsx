"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { consultationLabel, nav, site } from "@/content/site";
import { XMark } from "../ui/x-frame";

export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && menu.current?.close();
    wide.addEventListener("change", close);
    return () => { window.removeEventListener("scroll", onScroll); wide.removeEventListener("change", close); };
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid ? "bg-obsidian" : ""}`}>
      <div className="wrap flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link href="/#top" className="flex min-h-11 items-center gap-3" aria-label="XFrame Athletics, back to top">
          <XMark className="h-6 w-6 text-bronze" />
          <span className="display whitespace-nowrap text-lg tracking-wide">XFrame Athletics</span>
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {nav.map((n) => <li key={n.href}><Link className="label inline-flex min-h-11 items-center text-[0.95rem] transition-colors hover:text-bronze" href={n.href}>{n.label}</Link></li>)}
            <li><Link className="label inline-flex min-h-11 items-center border border-bronze px-5 text-[0.95rem] transition-colors hover:bg-bronze hover:text-obsidian" href="/#assessment">Start assessment</Link></li>
          </ul>
        </nav>
        <button type="button" className="label -mr-2 min-h-11 px-2 text-base lg:hidden" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      </div>

      <dialog ref={menu} aria-label="Menu" className="h-dvh w-screen overflow-y-auto bg-obsidian text-bone" onClick={(e) => (e.target as Element).closest("a") && menu.current?.close()}>
        <div className="flex min-h-full flex-col px-5 pb-8">
          <div className="flex h-16 items-center justify-between">
            <XMark className="h-6 w-6 text-bronze" />
            <button type="button" className="label -mr-2 min-h-11 px-2 text-base" onClick={() => menu.current?.close()}>Close</button>
          </div>
          <nav aria-label="Mobile" className="my-auto py-8">
            <ul>{nav.map((n) => <li key={n.href}><Link href={n.href} className="display block py-2 text-5xl">{n.label}</Link></li>)}</ul>
          </nav>
          <Link href="/#assessment" className="btn w-full">Start assessment</Link>
          <a href={site.calendly} target="_blank" rel="noopener noreferrer" className="link mt-4 self-center">{consultationLabel}</a>
        </div>
      </dialog>
    </header>
  );
}
