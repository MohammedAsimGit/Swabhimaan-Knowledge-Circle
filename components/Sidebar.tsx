"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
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
      {/* MOBILE TOP BAR — floating identity card over the soft canvas */}
      <header className="shrink-0 px-4 pb-2 pt-3 md:hidden">
        <div className="flex items-center justify-between gap-3 rounded-[22px] border border-[#141428]/[0.06] bg-white/85 py-2 pl-2.5 pr-2 shadow-[0_18px_40px_-32px_rgba(15,23,42,0.9)] backdrop-blur-xl">
          <Link
            href="/"
            aria-label="Swabhimaan Knowledge Circle — dashboard"
            className="flex min-w-0 items-center gap-2.5"
          >
            <img
              src="/swabhimaan.jpg"
              alt=""
              aria-hidden="true"
              className="h-10 w-10 shrink-0 rounded-full ring-1 ring-[#0B4F4C]/15"
            />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-[14px] font-bold leading-tight tracking-[-0.01em] text-[#141428]">
                  Swabhimaan
                </span>
                <span className="shrink-0 rounded-full bg-[#0B4F4C]/10 px-1.5 py-[1px] text-[8px] font-bold uppercase tracking-[0.12em] text-[#0B4F4C]">
                  KC
                </span>
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-medium tracking-[0.01em] text-[#141428]/40">
                Knowledge Movement
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-full bg-[#0B4F4C] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#FFE7B8]">
              {daysToEvent()} d
            </span>
            <Link
              href="/events"
              aria-label="Events"
              className="grid h-9 w-9 place-items-center rounded-full bg-[#141428]/[0.05] text-[#141428]/60 transition active:scale-95"
            >
              <CalendarDays size={16} />
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              aria-label="Log out"
              className="grid h-9 w-9 place-items-center rounded-full bg-[#141428]/[0.05] text-[#141428]/60 transition active:scale-95"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* DESKTOP SIDEBAR — unchanged 256px navy column */}
      <aside className="hidden shrink-0 overflow-y-auto rounded-3xl bg-[#0F172A] p-5 text-white shadow-2xl md:static md:flex md:h-[calc(100vh-3rem)] md:w-64 md:flex-col">
        <Link
          href="/"
          className="hidden flex-col items-center border-b border-slate-700 pb-6 pt-2 text-center md:flex"
        >
          <img
            src="/swabhimaan.jpg"
            alt="Swabhimaan Knowledge Circle"
            className="mb-3 h-16 w-16 rounded-full shadow-lg ring-2 ring-[#F2A541]/35"
          />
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

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="mt-3 flex items-center gap-3 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-red-400/40 hover:bg-white/5 hover:text-white"
        >
          <LogOut size={18} />
          Log Out
        </button>
      </aside>

      <MobileNav />
    </>
  );
}
