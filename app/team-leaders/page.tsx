"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, Pencil, Phone, Plus, Target, Trash2, UserPlus, Users, X } from "lucide-react";

interface Leader {
  id: string;
  name: string;
  role: string;
  phone: string;
  target: number;
}

interface Student {
  id: string;
  addedByLeader: string;
}

const EMPTY_LEADER = { name: "", role: "Mobilization Lead", phone: "", target: "20" };

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function TeamLeadersPage() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_LEADER);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingLeader, setEditingLeader] = useState<Leader | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [leadersRes, studentsRes] = await Promise.all([
        fetch("/api/leaders", { cache: "no-store" }),
        fetch("/api/students", { cache: "no-store" }),
      ]);
      const leadersJson = await leadersRes.json();
      const studentsJson = await studentsRes.json();
      if (leadersJson.success) setLeaders(leadersJson.data);
      if (studentsJson.success) setStudents(studentsJson.data);
    } catch (error) {
      console.error("Failed to load leaders", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const countFor = (name: string) =>
    students.filter((student) => student.addedByLeader === name).length;

  const openAddModal = () => {
    setEditingLeader(null);
    setForm(EMPTY_LEADER);
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (leader: Leader) => {
    setEditingLeader(leader);
    setForm({
      name: leader.name,
      role: leader.role,
      phone: leader.phone,
      target: String(leader.target),
    });
    setError("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const endpoint = editingLeader ? `/api/leaders/${editingLeader.id}` : "/api/leaders";
    const method = editingLeader ? "PUT" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, target: Number(form.target) }),
      });
      const data = await res.json();

      if (data.success) {
        setIsModalOpen(false);
        setEditingLeader(null);
        setForm(EMPTY_LEADER);
        await fetchData();
      } else {
        setError(data.error ?? "Failed to save leader");
      }
    } catch {
      setError("Failed to save leader");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (leader: Leader) => {
    if (
      !window.confirm(
        `Delete ${leader.name}? Their students will be kept and marked "Unassigned (Deleted Leader)". This cannot be undone.`
      )
    )
      return;

    setDeletingId(leader.id);
    try {
      const res = await fetch(`/api/leaders/${leader.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await fetchData();
      } else {
        window.alert(data.error ?? "Failed to delete leader");
      }
    } catch {
      window.alert("Failed to delete leader");
    } finally {
      setDeletingId(null);
    }
  };

  const totalTarget = leaders.reduce((sum, leader) => sum + leader.target, 0);
  const totalRegistered = leaders.reduce((sum, leader) => sum + countFor(leader.name), 0);

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-4 pb-28 pt-2 md:gap-5 md:p-6 md:pb-10 lg:p-8">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center md:gap-4">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#0F766E] md:text-[10.5px] md:font-semibold md:tracking-[0.22em]">
            Team Leaders
          </p>
          <h1 className="mt-1 text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#141428] md:text-2xl md:tracking-tight md:text-[#0F172A]">
            Mobilization team
          </h1>
          <p className="mt-1 text-[12.5px] leading-snug text-[#141428]/45 md:mt-1 md:text-sm md:text-slate-500">
            {loading
              ? "Loading team…"
              : `${leaders.length} leaders · ${totalRegistered} of ${totalTarget} target registrations`}
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F766E] px-5 py-3.5 text-[13px] font-semibold text-white shadow-[0_16px_30px_-18px_rgba(15,118,110,0.9)] transition-all active:scale-[0.99] md:w-auto md:rounded-xl md:py-3 md:text-sm md:shadow-md md:hover:-translate-y-px md:hover:bg-[#0d635c] md:active:translate-y-0"
        >
          <UserPlus size={18} />
          Add Leader
        </button>
      </div>

      {/* LEADER GRID */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {loading ? (
          <div className="col-span-full rounded-3xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            Loading leaders...
          </div>
        ) : leaders.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            No leaders yet. Add the first one to start mobilizing.
          </div>
        ) : (
          leaders.map((leader) => {
            const count = countFor(leader.name);
            const percent = leader.target
              ? Math.min(100, Math.round((count / leader.target) * 100))
              : 0;
            const open = expandedId === leader.id;
            return (
              <div
                key={leader.id}
                className={`overflow-hidden rounded-[20px] border border-[#141428]/[0.06] bg-white transition-shadow duration-300 md:rounded-3xl md:border-slate-100 md:p-6 md:shadow-sm ${
                  open
                    ? "shadow-[0_18px_40px_-30px_rgba(15,23,42,0.9)]"
                    : "shadow-[0_8px_20px_-26px_rgba(15,23,42,0.8)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : leader.id)}
                  aria-expanded={open}
                  aria-label={`${open ? "Hide" : "Show"} details for ${leader.name}`}
                  className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left md:cursor-default md:items-start md:justify-between md:gap-3 md:p-0"
                >
                  <span className="flex min-w-0 flex-1 items-center gap-2.5 md:gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#141428] text-[11px] font-bold text-white md:h-11 md:w-11 md:bg-[#0F172A] md:text-sm">
                      {initials(leader.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-semibold text-[#141428] md:text-[15px] md:font-bold md:text-[#0F172A]">
                        {leader.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[#141428]/40 md:text-xs md:text-slate-500">
                        {leader.role}
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold md:px-2.5 md:py-1 md:text-[11px] ${
                        percent >= 100
                          ? "bg-green-100 text-green-700"
                          : percent >= 50
                            ? "bg-[#0F766E]/10 text-[#0F766E]"
                            : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {percent}%
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-[#141428]/35 transition-transform duration-300 md:hidden ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out md:block ${
                    open
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0 md:grid-rows-[1fr] md:opacity-100"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="flex flex-col px-3.5 pb-3.5 md:px-0 md:pb-0">
                      <div className="flex items-center gap-2 text-[11.5px] text-[#141428]/45 md:mt-4 md:text-xs md:text-slate-500">
                        <Phone size={13} className="text-[#141428]/25 md:text-slate-400" />
                        {leader.phone || "No phone saved"}
                      </div>

                      <div className="mt-2.5 md:mt-4">
                        <div className="flex items-baseline justify-between text-[11px] font-semibold text-[#141428]/45 md:text-xs md:font-medium md:text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <Users size={13} className="text-slate-400" />
                            {count} students
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Target size={13} className="text-slate-400" />
                            {leader.target} target
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#141428]/[0.07] md:h-2 md:bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#0F766E] transition-all duration-700"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] font-medium text-slate-400 md:mt-2">
                          {count} / {leader.target} Target
                        </p>
                      </div>

                      <div className="mt-2.5 flex items-center justify-end gap-1.5 border-t border-[#141428]/[0.06] pt-2.5 md:mt-4 md:gap-2 md:border-slate-100 md:pt-3">
                        <button
                          onClick={() => openEditModal(leader)}
                          aria-label={`Edit ${leader.name}`}
                          className="flex items-center gap-1.5 rounded-full bg-[#141428]/[0.05] px-3 py-1.5 text-[11.5px] font-semibold text-[#141428]/70 transition-colors md:rounded-lg md:bg-transparent md:px-3 md:text-xs md:text-blue-600 md:hover:bg-blue-50"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(leader)}
                          aria-label={`Delete ${leader.name}`}
                          disabled={deletingId === leader.id}
                          className="flex items-center gap-1.5 rounded-full bg-[#141428]/[0.05] px-3 py-1.5 text-[11.5px] font-semibold text-red-500 transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:rounded-lg md:bg-transparent md:px-3 md:text-xs md:text-red-600 md:hover:bg-red-50"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ADD LEADER MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsModalOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingLeader ? "Edit leader" : "Add leader"}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#0F172A]">
                {editingLeader ? "Edit Leader" : "Add Leader"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                aria-label="Close leader dialog"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="leader-name" className="text-sm font-semibold text-slate-700">
                  Name
                </label>
                <input
                  id="leader-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Rahul Sharma"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
              <div>
                <label htmlFor="leader-role" className="text-sm font-semibold text-slate-700">
                  Role
                </label>
                <input
                  id="leader-role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="e.g. Mobilization Lead"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label htmlFor="leader-phone" className="text-sm font-semibold text-slate-700">
                    Phone
                  </label>
                  <input
                    id="leader-phone"
                    type="tel"
                    inputMode="numeric"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Optional"
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>
                <div className="w-28">
                  <label htmlFor="leader-target" className="text-sm font-semibold text-slate-700">
                    Target
                  </label>
                  <input
                    id="leader-target"
                    type="number"
                    min={0}
                    value={form.target}
                    onChange={(e) => setForm({ ...form, target: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] py-3 text-sm font-semibold text-white transition hover:bg-[#0d635c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus size={16} />
                {saving
                  ? "Saving..."
                  : editingLeader
                    ? "Save Changes"
                    : "Add Leader"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
