"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, UserCog, Users } from "lucide-react";

const NAV = [
  { href: "/", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/students", label: "Students", shortLabel: "Students", icon: Users },
  { href: "/team-leaders", label: "Team Leaders", shortLabel: "Leaders", icon: UserCog },
  { href: "/events", label: "Events", shortLabel: "Events", icon: CalendarDays },
] as const;

/**
 * Mobile-only navigation: a floating dark pill anchored to the bottom of the
 * screen. The active destination expands into a white capsule with its label,
 * the rest stay as icons. Hidden from `md` upwards, where the sidebar takes over.
 */
export default function MobileNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-1 rounded-full bg-[#0B1020] p-2 shadow-[0_22px_45px_-18px_rgba(11,16,32,0.85)]">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`flex h-[52px] shrink-0 items-center rounded-full transition-all duration-300 ease-out ${
                active
                  ? "bg-white px-3.5 text-[#0B1020] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.6)]"
                  : "w-[52px] justify-center text-white/50 active:scale-95"
              }`}
            >
              <Icon size={21} strokeWidth={active ? 2.2 : 1.8} className="shrink-0" />
              <span
                className={`overflow-hidden whitespace-nowrap text-[12.5px] font-semibold tracking-[-0.01em] transition-all duration-300 ease-out ${
                  active ? "ml-2 max-w-[92px] opacity-100" : "ml-0 max-w-0 opacity-0"
                }`}
              >
                {item.shortLabel}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
