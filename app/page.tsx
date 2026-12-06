import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  User,
} from "lucide-react";
import { EVENT_DATE_LABEL } from "@/lib/leaders";

const DETAILS = [
  { icon: Calendar, label: "Event date", value: "Sunday, 13 Dec 2026" },
  { icon: Clock, label: "Start time", value: "10:00 AM" },
  { icon: MapPin, label: "Venue", value: "Karumariamma Function Hall" },
  { icon: User, label: "Host", value: "Gaurav Sureka" },
];

const AGENDA = [
  { title: "Welcome", accent: "bg-[#0F766E]/10 text-[#0F766E]" },
  { title: "Recap", accent: "bg-[#F59E0B]/15 text-[#B45309]" },
  { title: "Financial Literacy", accent: "bg-[#0284C7]/10 text-[#0284C7]" },
  { title: "Introducing the KC", accent: "bg-[#0F172A]/10 text-[#0F172A]" },
  { title: "Teamwork", accent: "bg-[#0F766E]/10 text-[#0F766E]" },
  { title: "Mentorship", accent: "bg-[#F59E0B]/15 text-[#B45309]" },
  { title: "Action", accent: "bg-[#0284C7]/10 text-[#0284C7]" },
];

export default function WelcomePage() {
  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-5 p-4 pb-10 md:p-6 lg:p-8">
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

          <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
            SWABHIMAAN
            <br className="sm:hidden" /> KNOWLEDGE CIRCLE
          </h1>

          <p className="mt-3 text-base font-semibold text-[#F59E0B] sm:text-lg">
            Think Bigger. Learn Smarter. Lead Better.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {DETAILS.map((detail) => {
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
            {EVENT_DATE_LABEL} · Karumariamma Function Hall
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
  );
}
