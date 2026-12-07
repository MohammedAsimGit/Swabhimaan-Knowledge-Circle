"use client";

import { useState } from "react";
import { Calendar, MapPin, Plus, X } from "lucide-react";

interface EventItem {
  id: string;
  name: string;
  date: string;
  venue: string;
}

const LAUNCH_EVENT: EventItem = {
  id: "launch-2026",
  name: "Swabhimaan Knowledge Circle - Launch",
  date: "2026-12-13",
  venue: "Karumariamma Function Hall",
};

const EMPTY_EVENT = { name: "", date: "", venue: "" };

function formatDate(value: string) {
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([LAUNCH_EVENT]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_EVENT);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;

    setEvents((current) => [
      {
        id: `local-${Date.now()}`,
        name,
        date: form.date,
        venue: form.venue.trim(),
      },
      ...current,
    ]);
    setForm(EMPTY_EVENT);
    setIsModalOpen(false);
  };

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-4 pb-28 pt-2 md:gap-5 md:p-6 md:pb-10 lg:p-8">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center md:gap-4">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#0F766E] md:text-[10.5px] md:font-semibold md:tracking-[0.22em]">
            Events
          </p>
          <h1 className="mt-1 text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#141428] md:text-2xl md:tracking-tight md:text-[#0F172A]">
            Events Management
          </h1>
          <p className="mt-1 text-[12.5px] leading-snug text-[#141428]/45 md:mt-1 md:text-sm md:text-slate-500">
            {events.length} {events.length === 1 ? "event" : "events"} · registrations are
            tracked against the launch event for now.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F766E] px-5 py-3.5 text-[13px] font-semibold text-white shadow-[0_16px_30px_-18px_rgba(15,118,110,0.9)] transition-all active:scale-[0.99] md:w-auto md:rounded-xl md:py-3 md:text-sm md:shadow-md md:hover:-translate-y-px md:hover:bg-[#0d635c] md:active:translate-y-0"
        >
          <Plus size={18} />
          Create New Event
        </button>
      </div>

      {/* EVENT CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {events.map((event) => (
          <div
            key={event.id}
            className="flex flex-col rounded-[26px] border-0 bg-[#D8D2FA] p-5 shadow-[0_18px_40px_-34px_rgba(15,23,42,0.9)] md:rounded-3xl md:border md:border-slate-100 md:bg-white md:p-6 md:shadow-sm"
          >
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/60 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#141428]/60 md:bg-[#0F766E]/10 md:text-[10.5px] md:tracking-[0.12em] md:text-[#0F766E]">
              Upcoming
            </span>
            <h2 className="mt-3 text-[16px] font-bold leading-snug tracking-[-0.01em] text-[#141428] md:text-[15px] md:tracking-normal md:text-[#0F172A]">
              {event.name}
            </h2>

            <div className="mt-4 space-y-2 text-[11.5px] text-[#141428]/60 md:text-xs md:text-slate-500">
              <p className="flex items-center gap-2">
                <Calendar size={14} className="text-[#141428]/35 md:text-slate-400" />
                {event.date ? formatDate(event.date) : "Date to be announced"}
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={14} className="text-[#141428]/35 md:text-slate-400" />
                {event.venue || "Venue to be announced"}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="px-1 text-[10.5px] leading-relaxed text-[#141428]/35 md:px-0 md:text-[11px] md:text-slate-400">
        Event storage is not wired to the database yet — new events stay in this session
        until the events API lands.
      </p>

      {/* ADD EVENT MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsModalOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create new event"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#0F172A]">Create New Event</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                aria-label="Close create event dialog"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="event-name" className="text-sm font-semibold text-slate-700">
                  Event name
                </label>
                <input
                  id="event-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Swabhimaan Meeting 2"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
              <div>
                <label htmlFor="event-date" className="text-sm font-semibold text-slate-700">
                  Date
                </label>
                <input
                  id="event-date"
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
              <div>
                <label htmlFor="event-venue" className="text-sm font-semibold text-slate-700">
                  Venue
                </label>
                <input
                  id="event-venue"
                  required
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="e.g. Karumariamma Function Hall"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] py-3 text-sm font-semibold text-white transition hover:bg-[#0d635c]"
              >
                <Plus size={16} />
                Create Event
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
