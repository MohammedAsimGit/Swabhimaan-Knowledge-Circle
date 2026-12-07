"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  LayoutDashboard,
  UserCog,
  Users,
} from "lucide-react";
import { EVENT_DATE_LABEL, EVENT_ISO } from "@/lib/leaders";
import MobileNav from "@/components/MobileNav";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/students", label: "Students", icon: Users },
  { href: "/team-leaders", label: "Team Leaders", icon: UserCog },
  { href: "/events", label: "Events", icon: CalendarDays },
] as const;

function daysToEvent() {
  const diff = new Date(EVENT_ISO).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* MOBILE TOP BAR — compact identity header, navigation lives in the bottom pill */}
      <header className="flex shrink-0 items-center justify-between gap-3 px-4 pb-1 pt-4 md:hidden">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#0F766E] text-[13px] font-extrabold text-white shadow-[0_10px_22px_-12px_rgba(15,118,110,0.9)]">
            SK
          </span>
          <span className="min-w-0">
            <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#141428]/40">
              Swabhimaan
            </span>
            <span className="block truncate text-[15px] font-bold leading-tight text-[#141428]">
              Knowledge Circle
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-[#D8D2FA] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#141428]/70">
            {daysToEvent()}d
          </span>
          <Link
            href="/events"
            aria-label="Events"
            className="grid h-10 w-10 place-items-center rounded-full border border-[#141428]/10 bg-white text-[#141428] shadow-[0_8px_20px_-14px_rgba(15,23,42,0.7)] transition active:scale-95"
          >
            <CalendarDays size={18} />
          </Link>
        </div>
      </header>

      {/* DESKTOP SIDEBAR — unchanged 256px navy column */}
      <aside className="hidden shrink-0 overflow-y-auto rounded-3xl bg-[#0F172A] p-5 text-white shadow-2xl md:static md:flex md:h-[calc(100vh-3rem)] md:w-64 md:flex-col">
        <Link
          href="/"
          className="hidden flex-col items-center border-b border-slate-700 pb-6 pt-2 text-center md:flex"
        >
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#F59E0B] text-2xl font-bold text-[#0F172A] shadow-lg">
            SK
          </div>
          <h2 className="text-lg font-bold">Swabhimaan</h2>
          <p className="text-xs text-slate-400">Knowledge Movement</p>
        </Link>

        <nav className="mt-2 flex flex-col gap-2 md:mt-8">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-white text-[#0F172A] shadow-sm"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} className={active ? "text-[#0F766E]" : ""} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 rounded-2xl border border-slate-700 bg-slate-800/50 p-4 md:mt-auto">
          <div className="mb-2 flex items-center gap-2 text-slate-300">
            <CalendarDays size={14} />
            <span className="text-xs font-medium uppercase tracking-wider">Event Day</span>
          </div>
          <div className="text-xl font-bold text-white md:text-2xl">13 Dec 2026</div>
          <p className="mt-1 text-xs font-medium text-[#F59E0B]">Sunday • 10:00 AM</p>
          <p className="mt-3 text-[11px] text-slate-400">
            {EVENT_DATE_LABEL} · {daysToEvent()} days to go
          </p>
        </div>
      </aside>

      <MobileNav />
    </>
  );
}
