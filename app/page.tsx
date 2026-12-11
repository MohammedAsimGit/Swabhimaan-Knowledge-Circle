"use client";

import Link from "next/link";
import useSWR from "swr";
import Skeleton from "@/components/Skeleton";
import AttendanceSummary from "@/components/AttendanceSummary";
import { fetcher } from "@/lib/fetcher";
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  User,
} from "lucide-react";

interface ActiveEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  host: string;
  isActive: boolean;
}

const AGENDA = [
  { title: "Welcome", accent: "bg-[#0F766E]/10 text-[#0F766E]" },
  { title: "Recap", accent: "bg-[#F59E0B]/15 text-[#B45309]" },
  { title: "Financial Literacy", accent: "bg-[#0284C7]/10 text-[#0284C7]" },
  { title: "Introducing the KC", accent: "bg-[#0F172A]/10 text-[#0F172A]" },
  { title: "Teamwork", accent: "bg-[#0F766E]/10 text-[#0F766E]" },
  { title: "Mentorship", accent: "bg-[#F59E0B]/15 text-[#B45309]" },
  { title: "Action", accent: "bg-[#0284C7]/10 text-[#0284C7]" },
];

const MOBILE_TINTS = ["bg-[#FBCE86]", "bg-[#C6DDF7]"];

function formatDate(value: string) {
  if (!value) return "Date to be announced";
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function daysUntil(value: string) {
  if (!value) return null;
  const target = new Date(`${value}T00:00:00`).getTime();
  if (Number.isNaN(target)) return null;
  return Math.max(0, Math.ceil((target - Date.now()) / 86_400_000));
}

export default function WelcomePage() {
  // The featured event comes from the database, so the home page follows
  // whatever is marked "Show on Home Screen" on the Events page.
  const { data, isLoading } = useSWR<{ success: boolean; data: ActiveEvent[] }>(
    "/api/events?active=true",
    fetcher,
    { keepPreviousData: true }
  );

  // Attendance marks live on each student record, so one list gives both counts.
  const { data: studentsData } = useSWR<{
    success: boolean;
    data: { isPresent?: boolean; referrals?: { isPresent?: boolean }[] }[];
  }>("/api/students", fetcher, { keepPreviousData: true });

  const event = data?.data?.[0] ?? null;
  const loaded = !isLoading;

  const students = studentsData?.data ?? [];

  const title = event?.title ?? (loaded ? "No active event currently." : "Loading event…");
  const dateLabel = event ? formatDate(event.date) : "Date to be announced";
  const timeLabel = event?.time || "Time to be announced";
  const venueLabel = event?.venue || "Venue to be announced";
  const hostLabel = event?.host || "Host to be announced";
  const days = event ? daysUntil(event.date) : null;

  const details = [
    { icon: Calendar, label: "Event date", value: dateLabel },
    { icon: Clock, label: "Start time", value: timeLabel },
    { icon: MapPin, label: "Venue", value: venueLabel },
    { icon: User, label: "Host", value: hostLabel },
  ];

  return (
    <>
      {/* ============================ MOBILE ============================ */}
      <div className="flex flex-col gap-6 px-4 pb-28 pt-2 md:hidden">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-[30px] bg-[#D8D2FA] p-6 text-[#141428]">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.45]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
              backgroundSize: "18px 18px",
            }}
          />
          <div className="pointer-events-none absolute -right-14 -top-12 h-44 w-44 rounded-full bg-[#9F8FF6]/50 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-[#FBCE86]/60 blur-2xl" />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#141428]/60">
              <Sparkles size={12} /> {dateLabel}
            </span>

            {isLoading ? (
              <div className="mt-4 flex flex-col gap-2.5">
                <Skeleton className="h-9 w-4/5" />
                <Skeleton className="h-9 w-3/5" />
              </div>
            ) : (
              <h1 className="mt-4 text-[32px] font-bold leading-[0.98] tracking-[-0.035em]">
                {title}
              </h1>
            )}

            <p className="mt-2.5 text-[12.5px] font-semibold text-[#141428]/55">
              Think Bigger. Learn Smarter. Lead Better.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {days !== null && (
                <span className="rounded-full bg-[#0B1020] px-3.5 py-2 text-[10.5px] font-bold text-white">
                  {days} days to go
                </span>
              )}
              <span className="rounded-full bg-white/60 px-3.5 py-2 text-[10.5px] font-semibold text-[#141428]/70">
                {timeLabel}
              </span>
            </div>
          </div>
        </section>

        {/* EVENT DETAILS — bento cards. Text wraps, nothing is cut off. */}
        <section className="grid grid-cols-2 gap-2.5">
          <div className="col-span-2 flex items-center gap-3 rounded-[26px] bg-[#D8D2FA] p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/70 text-[#5B4BA8]">
              <Calendar size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#141428]/40">
                Event date
              </p>
              <p className="mt-1 text-[15.5px] font-bold leading-tight tracking-[-0.01em] text-[#141428]">
                {dateLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-2.5 rounded-[24px] border border-[#141428]/[0.07] bg-white p-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F59E0B]/15 text-[#B45309]">
              <Clock size={16} />
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#141428]/35">
                Start time
              </p>
              <p className="mt-1 break-words text-[12.5px] font-bold leading-snug text-[#141428]">
                {timeLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-2.5 rounded-[24px] border border-[#141428]/[0.07] bg-white p-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0F766E]/10 text-[#0F766E]">
              <User size={16} />
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#141428]/35">
                Host
              </p>
              <p className="mt-1 break-words text-[12.5px] font-bold leading-snug text-[#141428]">
                {hostLabel}
              </p>
            </div>
          </div>

          <div className="col-span-2 flex items-center gap-3 rounded-[24px] border border-[#141428]/[0.07] bg-white p-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0284C7]/10 text-[#0284C7]">
              <MapPin size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#141428]/35">
                Venue
              </p>
              <p className="mt-1 break-words text-[12.5px] font-bold leading-snug text-[#141428]">
                {venueLabel}
              </p>
            </div>
          </div>
        </section>

        {/* ATTENDANCE */}
        <AttendanceSummary students={students} hasEvent={Boolean(event)} />

        {/* AGENDA */}
        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between px-1">
            <h2 className="text-[21px] font-bold tracking-[-0.02em] text-[#141428]">
              Event day
            </h2>
            <span className="text-[11px] font-semibold text-[#141428]/40">7 sessions</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {AGENDA.map((item, index) => (
              <div
                key={item.title}
                className={`flex min-h-[100px] flex-col justify-between rounded-[24px] p-3.5 ${MOBILE_TINTS[index % 2]}`}
              >
                <span className="w-fit rounded-full bg-white/60 px-2.5 py-1 text-[9.5px] font-bold text-[#141428]/55">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[14px] font-semibold leading-[1.2] tracking-[-0.01em] text-[#141428]">
                  {item.title}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* VISION */}
        <section className="rounded-[26px] border border-[#141428]/[0.07] bg-white p-5">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#0F766E]">
            Our vision
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-[#141428]/65">
            A learning forum for undergraduate students to build financial awareness,
            practical life skills, leadership and confidence.
          </p>
          <p className="mt-4 rounded-2xl bg-[#FBCE86]/45 p-3.5 text-[12.5px] italic leading-relaxed text-[#3A2A08]">
            “Education gives you knowledge. Leadership gives you responsibility.”
          </p>
        </section>

        {/* CTA */}
        <Link
          href="/students"
          className="flex items-center justify-between gap-2 rounded-full bg-[#0B1020] px-5 py-4 text-[13px] font-semibold text-white shadow-[0_18px_35px_-20px_rgba(11,16,32,0.9)] transition active:scale-[0.99]"
        >
          Manage student registrations
          <ArrowRight size={17} />
        </Link>

        <p className="pb-1 text-center text-[10px] font-medium text-[#141428]/35">
          {dateLabel} · {venueLabel}
        </p>
      </div>

      {/* ============================ DESKTOP ============================ */}
      <div className="mx-auto hidden max-w-[1400px] flex-col gap-5 p-4 pb-10 md:flex md:p-6 lg:p-8">
        {/* HERO BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-[#0F172A] px-6 py-10 text-white shadow-panel md:px-10 md:py-14">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#0F766E]/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-[#F59E0B]/20 blur-3xl" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/70">
              <Sparkles size={13} className="text-[#F59E0B]" />
              Knowledge Movement
            </span>

            {isLoading ? (
              <div className="mt-5 flex max-w-3xl flex-col gap-3">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-10 w-1/2" />
              </div>
            ) : (
              <h1 className="mt-5 max-w-3xl text-3xl font-bold uppercase leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
                {title}
              </h1>
            )}

            <p className="mt-3 text-base font-semibold text-[#F59E0B] sm:text-lg">
              Think Bigger. Learn Smarter. Lead Better.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {details.map((detail) => {
                const Icon = detail.icon;
                return (
                  <div
                    key={detail.label}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-sm"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#F59E0B]">
                      <Icon size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
                        {detail.label}
                      </p>
                      <p className="truncate text-[13.5px] font-semibold text-white">
                        {detail.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* VISION & AGENDA */}
        <section className="grid gap-4 md:grid-cols-2 md:gap-5">
          <div className="flex flex-col rounded-3xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#0F766E]">
              Our Vision
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-[#0F172A]">
              Why we gather
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
              A learning forum for undergraduate students to build financial awareness,
              practical life skills, leadership and confidence for the next stage of their
              journey.
            </p>

            <blockquote className="mt-6 rounded-2xl border-l-4 border-[#F59E0B] bg-[#F59E0B]/[0.07] p-4 text-[14.5px] italic leading-relaxed text-[#3A2A08]">
              “Education gives you knowledge. Leadership gives you responsibility.”
            </blockquote>

            <p className="mt-auto pt-6 text-xs font-medium text-slate-400">
              {dateLabel} · {venueLabel}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#0F766E]">
              The Agenda
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-[#0F172A]">
              Seven discussions
            </h2>

            <ol className="mt-5 space-y-2.5">
              {AGENDA.map((item, index) => (
                <li
                  key={item.title}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-2.5"
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${item.accent}`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[13.5px] font-medium text-slate-700">
                    {item.title}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ATTENDANCE */}
        <AttendanceSummary students={students} hasEvent={Boolean(event)} />

        {/* QUICK ACTION */}
        <section className="rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-sm md:p-8">
          <h2 className="text-lg font-bold text-[#0F172A]">Ready when you are</h2>
          <p className="mx-auto mt-1 max-w-xl text-sm text-slate-500">
            Add registrations, follow up with tentative students and export the list for
            event day.
          </p>
          <Link
            href="/students"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-16px_rgba(14,90,107,0.9)] transition-all hover:-translate-y-px hover:bg-[#0d635c] active:translate-y-0 sm:w-auto"
          >
            Manage Student Registrations
            <ArrowRight size={17} />
          </Link>
        </section>
      </div>
    </>
  );
}
