"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  LayoutDashboard,
  Menu,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { EVENT_DATE_LABEL, EVENT_ISO } from "@/lib/leaders";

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
  const [isOpen, setIsOpen] = useState(false);

  // The mobile drawer should never survive a navigation.
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* MOBILE HEADER */}
      <header className="flex h-14 shrink-0 items-center justify-between bg-[#0F172A] px-4 text-white shadow-md md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F59E0B] text-[13px] font-bold text-[#0F172A]">
            SK
          </span>
          <span className="text-[15px] font-bold">Swabhimaan</span>
        </Link>
        <button
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="app-sidebar"
          className="rounded-lg p-1.5 transition hover:bg-white/10"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* MOBILE BACKDROP */}
      {isOpen && (
        <button
          aria-label="Close menu"
          onClick={() => setIsOpen(false)}
          className="fixed inset-x-0 bottom-0 top-14 z-30 bg-black/40 md:hidden"
        />
      )}

      {/* SIDEBAR — off-canvas on mobile, fixed 256px column on desktop */}
      <aside
        id="app-sidebar"
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed bottom-0 left-0 top-14 z-40 w-72 flex-col overflow-y-auto rounded-r-3xl bg-[#0F172A] p-5 text-white shadow-2xl md:static md:inset-auto md:z-auto md:flex md:h-[calc(100vh-3rem)] md:w-64 md:shrink-0 md:rounded-3xl md:shadow-2xl`}
      >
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
    </>
  );
}
