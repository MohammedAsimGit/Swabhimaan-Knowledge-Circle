"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
  User,
  X,
} from "lucide-react";

interface EventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  host: string;
  isActive: boolean;
}

type EventForm = {
  title: string;
  date: string;
  time: string;
  venue: string;
  host: string;
  isActive: boolean;
};

const EMPTY_FORM: EventForm = {
  title: "",
  date: "",
  time: "",
  venue: "",
  host: "",
  isActive: false,
};

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0F766E] focus:bg-white focus:ring-2 focus:ring-[#0F766E]/30";

const LABEL_CLASS = "text-[12.5px] font-semibold text-slate-700";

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

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setEvents(data.data);
        setError("");
      } else {
        setError(data.error ?? "Failed to load events");
      }
    } catch {
      setError("Network error — could not reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEdit = (event: EventItem) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      date: event.date,
      time: event.time,
      venue: event.venue,
      host: event.host,
      isActive: event.isActive,
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      const res = await fetch(editingId ? `/api/events/${editingId}` : "/api/events", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.success) {
        setIsModalOpen(false);
        setForm(EMPTY_FORM);
        setEditingId(null);
        await fetchEvents();
      } else {
        setFormError(data.error ?? "Failed to save event");
      }
    } catch {
      setFormError("Network error — could not reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (event: EventItem) => {
    if (
      !window.confirm(
        `Delete "${event.title}"? This cannot be undone.`
      )
    )
      return;

    setDeletingId(event.id);
    try {
      const res = await fetch(`/api/events/${event.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await fetchEvents();
      } else {
        window.alert(data.error ?? "Failed to delete event");
      }
    } catch {
      window.alert("Failed to delete event");
    } finally {
      setDeletingId(null);
    }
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
            {loading
              ? "Loading events…"
              : `${events.length} ${events.length === 1 ? "event" : "events"} · the featured event shows on the home page.`}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F766E] px-5 py-3.5 text-[13px] font-semibold text-white shadow-[0_16px_30px_-18px_rgba(15,118,110,0.9)] transition-all active:scale-[0.99] md:w-auto md:rounded-xl md:py-3 md:text-sm md:shadow-md md:hover:-translate-y-px md:hover:bg-[#0d635c] md:active:translate-y-0"
        >
          <Plus size={18} />
          Create New Event
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-[13px] font-medium text-red-600">
          {error}
        </div>
      )}

      {/* EVENT CARDS */}
      {loading ? (
        <div className="rounded-[22px] bg-white p-6 text-center text-sm text-slate-500">
          Loading events…
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-[22px] bg-white p-8 text-center">
          <p className="text-[15px] font-semibold text-[#141428]">No events yet</p>
          <p className="mt-1 text-[12.5px] text-[#141428]/45">
            Create your first event to show it on the home page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">
          {events.map((event) => (
            <div
              key={event.id}
              className={`flex flex-col rounded-[26px] border-0 p-5 shadow-[0_18px_40px_-34px_rgba(15,23,42,0.9)] md:rounded-3xl md:border md:p-6 md:shadow-sm ${
                event.isActive
                  ? "bg-[#D8D2FA] md:border-[#0F766E]/25 md:bg-white"
                  : "bg-white md:border-slate-100"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/60 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#141428]/60 md:bg-[#0F766E]/10 md:text-[10.5px] md:tracking-[0.12em] md:text-[#0F766E]">
                  {event.isActive ? (
                    <>
                      <Star size={11} className="fill-current" /> On home
                    </>
                  ) : (
                    "Not featured"
                  )}
                </span>
              </div>

              <h2 className="mt-3 text-[16px] font-bold leading-snug tracking-[-0.01em] text-[#141428] md:text-[15px] md:tracking-normal md:text-[#0F172A]">
                {event.title}
              </h2>

              <div className="mt-4 space-y-2 text-[11.5px] text-[#141428]/60 md:text-xs md:text-slate-500">
                <p className="flex items-center gap-2">
                  <Calendar size={14} className="shrink-0 text-[#141428]/35 md:text-slate-400" />
                  {formatDate(event.date)}
                </p>
                <p className="flex items-center gap-2">
                  <Clock size={14} className="shrink-0 text-[#141428]/35 md:text-slate-400" />
                  {event.time || "Time to be announced"}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin size={14} className="shrink-0 text-[#141428]/35 md:text-slate-400" />
                  {event.venue || "Venue to be announced"}
                </p>
                <p className="flex items-center gap-2">
                  <User size={14} className="shrink-0 text-[#141428]/35 md:text-slate-400" />
                  {event.host || "Host to be announced"}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#141428]/[0.07] pt-3.5 md:border-slate-100">
                <button
                  onClick={() => openEdit(event)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#141428]/[0.05] py-2 text-[12px] font-semibold text-[#141428]/70 transition active:scale-[0.99] md:rounded-lg md:bg-slate-100 md:text-slate-700 md:hover:bg-slate-200"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(event)}
                  disabled={deletingId === event.id}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-red-50 py-2 text-[12px] font-semibold text-red-600 transition active:scale-[0.99] disabled:opacity-50 md:rounded-lg md:hover:bg-red-100"
                >
                  <Trash2 size={14} />
                  {deletingId === event.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? "Edit event" : "Create new event"}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[26px] bg-white p-5 shadow-2xl thin-scrollbar md:rounded-3xl md:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[#141428] md:text-xl md:tracking-normal md:text-[#0F172A]">
                  {editingId ? "Edit Event" : "Create New Event"}
                </h2>
                <p className="mt-0.5 text-[12px] text-[#141428]/45 md:text-sm md:text-slate-500">
                  {editingId
                    ? "Update the details or change the featured event."
                    : "Add an event for the Knowledge Circle."}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                aria-label="Close event dialog"
                className="-mr-1 -mt-1 shrink-0 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-[13px] font-medium text-red-600">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div>
                <label htmlFor="event-title" className={LABEL_CLASS}>
                  Event title
                </label>
                <input
                  id="event-title"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Swabhimaan Knowledge Circle - Launch"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <label htmlFor="event-date" className={LABEL_CLASS}>
                    Date
                  </label>
                  <input
                    id="event-date"
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex-1">
                  <label htmlFor="event-time" className={LABEL_CLASS}>
                    Time
                  </label>
                  <input
                    id="event-time"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    placeholder="10:00 AM"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="event-venue" className={LABEL_CLASS}>
                  Venue
                </label>
                <input
                  id="event-venue"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="e.g. Karumariamma Function Hall"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="event-host" className={LABEL_CLASS}>
                  Host
                </label>
                <input
                  id="event-host"
                  value={form.host}
                  onChange={(e) => setForm({ ...form, host: e.target.value })}
                  placeholder="e.g. Gaurav Sureka"
                  className={INPUT_CLASS}
                />
              </div>

              {/* FEATURED TOGGLE */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F6F5F2] px-3.5 py-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-[#141428]">
                    Show on Home Screen
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#141428]/45">
                    Only one event can be featured. This replaces the current one.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.isActive}
                  aria-label="Show on Home Screen"
                  onClick={() => setForm({ ...form, isActive: !form.isActive })}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    form.isActive ? "bg-[#0F766E]" : "bg-[#141428]/20"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      form.isActive ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#0d635c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Saving…
                  </>
                ) : editingId ? (
                  "Save Changes"
                ) : (
                  <>
                    <Plus size={16} /> Create Event
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
