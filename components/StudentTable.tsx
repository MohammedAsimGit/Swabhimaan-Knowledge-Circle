"use client";

import { useState } from "react";
import {
  ChevronDown,
  GraduationCap,
  Pencil,
  Phone,
  Trash2,
  X,
} from "lucide-react";

export interface Student {
  id: string;
  name: string;
  phone: string;
  class: string;
  degree: string;
  status: "100%" | "50/50";
  addedByLeader: string;
  /** Friends this student brings. Stored inside this record, not as new records. */
  referrals?: { name: string; isPresent?: boolean }[];
  /** Marked on the Attendance page on event day. */
  isPresent?: boolean;
  createdAt?: string;
}

type EditForm = {
  name: string;
  phone: string;
  class: string;
  degree: string;
  status: "100%" | "50/50";
  addedByLeader: string;
  /** Referred friends, name only. Stored inside this student record. */
  referrals: string[];
};

const EMPTY_EDIT: EditForm = {
  name: "",
  phone: "",
  class: "",
  degree: "",
  status: "100%",
  addedByLeader: "",
  referrals: [],
};

function iconForLeader(name: string) {
  return name.charAt(0).toUpperCase();
}

interface StudentTableProps {
  students: Student[];
  onRefresh: () => void | Promise<void>;
  loading?: boolean;
  /** Search text lives in the sticky header, so the page owns it. */
  searchTerm?: string;
}

export default function StudentTable({
  students,
  onRefresh,
  loading = false,
  searchTerm = "",
}: StudentTableProps) {
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editFormData, setEditFormData] = useState<EditForm>(EMPTY_EDIT);
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const total = students.length;
  const query = searchTerm.trim().toLowerCase();
  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query) ||
      s.phone.includes(query) ||
      s.addedByLeader.toLowerCase().includes(query) ||
      (s.referrals ?? []).some((r) => r.name.toLowerCase().includes(query))
  );

  /* ------------------------------ delete ------------------------------ */

  const handleDelete = async (student: Student) => {
    if (
      !window.confirm(
        `Delete ${student.name}? Are you sure you want to delete this student? This cannot be undone.`
      )
    )
      return;

    setDeletingId(student.id);
    try {
      const res = await fetch(`/api/students/${student.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await onRefresh();
      } else {
        window.alert(data.error ?? "Failed to delete student");
      }
    } catch {
      window.alert("Failed to delete student");
    } finally {
      setDeletingId(null);
    }
  };

  /* ------------------------------- edit ------------------------------- */

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setEditFormData({
      name: student.name,
      phone: student.phone,
      class: student.class,
      degree: student.degree,
      status: student.status,
      addedByLeader: student.addedByLeader,
      referrals: (student.referrals ?? []).map((r) => r.name),
    });
    setEditError("");
  };

  const updateEditReferral = (index: number, value: string) => {
    setEditFormData((prev) => {
      const next = [...prev.referrals];
      next[index] = value;
      return { ...prev, referrals: next };
    });
  };

  const addEditReferral = () => {
    setEditFormData((prev) => ({ ...prev, referrals: [...prev.referrals, ""] }));
  };

  const removeEditReferral = (index: number) => {
    setEditFormData((prev) => ({
      ...prev,
      referrals: prev.referrals.filter((_, i) => i !== index),
    }));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setIsUpdating(true);
    setEditError("");

    try {
      const res = await fetch(`/api/students/${editingStudent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editFormData,
          // Keep each friend's attendance mark when the student is edited.
          referrals: editFormData.referrals
            .map((name) => ({
              name: name.trim(),
              isPresent:
                (editingStudent.referrals ?? []).find(
                  (r) => r.name === name.trim()
                )?.isPresent ?? false,
            }))
            .filter((r) => r.name.length > 0),
        }),
      });
      const data = await res.json();

      if (data.success) {
        setEditingStudent(null);
        await onRefresh();
      } else {
        setEditError(data.error ?? "Failed to update student");
      }
    } catch {
      setEditError("Failed to update student");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      <section className="flex flex-1 flex-col rounded-[26px] border-0 bg-transparent md:border md:border-slate-100 md:bg-white md:shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-0 p-0 pb-3 md:flex-row md:items-center md:gap-4 md:border-b md:border-slate-100 md:p-6">
          <div>
            <h2 className="text-[17px] font-bold tracking-[-0.01em] text-[#141428] md:text-lg md:tracking-normal md:text-[#0F172A]">
              Master Student List
            </h2>
            <p className="mt-0.5 text-[11.5px] text-[#141428]/40 md:text-xs md:text-slate-500">
              {total} {total === 1 ? "registration" : "registrations"} recorded
            </p>
          </div>
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden flex-1 overflow-x-auto p-2 md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/50 text-xs uppercase text-slate-500">
              <tr>
                <th className="rounded-tl-xl px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Class / Degree</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Added By</th>
                <th className="rounded-tr-xl px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, row) => (
                  <tr key={row} className="border-b border-slate-50 last:border-0">
                    {Array.from({ length: 6 }).map((__, cell) => (
                      <td key={cell} className="px-6 py-4">
                        <div
                          className="h-3.5 animate-pulse rounded bg-slate-200/70"
                          style={{ width: cell === 0 ? "70%" : "55%" }}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    {total === 0
                      ? "No students found. Add the first one from the dashboard."
                      : "No students match your search."}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/50"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[#0F172A]">{s.name}</div>
                      {s.referrals && s.referrals.length > 0 && (
                        <div className="mt-1 inline-flex rounded-full bg-[#0F766E]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0F766E]">
                          + {s.referrals.length} Referred{" "}
                          {s.referrals.length === 1 ? "Friend" : "Friends"}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{s.phone}</td>
                    <td className="px-6 py-4 text-slate-600">
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium">
                        {s.class}
                      </span>
                      <span className="mx-2 text-slate-300">|</span> {s.degree}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          s.status === "100%"
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F172A] text-xs font-bold text-white">
                          {iconForLeader(s.addedByLeader)}
                        </div>
                        <span className="font-medium text-slate-600">{s.addedByLeader}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(s)}
                          title="Edit"
                          aria-label={`Edit ${s.name}`}
                          className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(s)}
                          title="Delete"
                          aria-label={`Delete ${s.name}`}
                          disabled={deletingId === s.id}
                          className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE — one thin row per student, tap to expand */}
        <div className="flex flex-col gap-1.5 p-0 pt-1 md:hidden">
          {loading ? (
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="rounded-[18px] bg-white px-3.5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-3.5 w-32 animate-pulse rounded bg-[#141428]/10" />
                  <div className="h-4 w-12 animate-pulse rounded-full bg-[#141428]/10" />
                </div>
              </div>
            ))
          ) : filteredStudents.length === 0 ? (
            <div className="rounded-[22px] bg-white p-6 text-center text-[13px] text-[#141428]/45">
              {total === 0
                ? "No students found. Add the first one from the dashboard."
                : "No students match your search."}
            </div>
          ) : (
            filteredStudents.map((s) => {
              const open = expandedId === s.id;
              return (
                <div
                  key={s.id}
                  className={`overflow-hidden rounded-[18px] bg-white transition-shadow duration-300 ${
                    open
                      ? "shadow-[0_18px_40px_-30px_rgba(15,23,42,0.9)]"
                      : "shadow-[0_8px_20px_-26px_rgba(15,23,42,0.8)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(open ? null : s.id)}
                    aria-expanded={open}
                    aria-label={`${open ? "Hide" : "Show"} details for ${s.name}`}
                    className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-[13.5px] font-semibold text-[#141428]">
                        {s.name}
                      </span>
                      {s.referrals && s.referrals.length > 0 && (
                        <span className="shrink-0 rounded-full bg-[#0F766E]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                          +{s.referrals.length}
                        </span>
                      )}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                          s.status === "100%"
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {s.status}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`text-[#141428]/35 transition-transform duration-300 ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="flex flex-col gap-2 px-3.5 pb-3.5">
                        <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#141428]/65">
                          <Phone size={13} className="text-[#141428]/30" /> {s.phone}
                        </p>
                        <p className="flex items-center gap-1.5 text-[11.5px] text-[#141428]/45">
                          <GraduationCap size={13} className="text-[#141428]/30" /> {s.class} •{" "}
                          {s.degree}
                        </p>
                        <div className="flex items-center gap-2">
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F172A] text-[10px] font-bold text-white">
                            {iconForLeader(s.addedByLeader)}
                          </div>
                          <span className="text-[11px] text-[#141428]/45">
                            Added by {s.addedByLeader}
                          </span>
                        </div>

                        {s.referrals && s.referrals.length > 0 && (
                          <div className="rounded-xl bg-[#141428]/[0.03] p-2.5">
                            <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#141428]/40">
                              Referred by {s.name}
                            </p>
                            <ul className="mt-1.5 flex flex-col gap-1">
                              {s.referrals.map((r, index) => (
                                <li
                                  key={`${r.name}-${index}`}
                                  className="flex items-center gap-1.5 text-[12px] font-medium text-[#141428]/70"
                                >
                                  <span className="h-1 w-1 rounded-full bg-[#0F766E]" />
                                  {r.name}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="mt-1 flex items-center gap-2 border-t border-[#141428]/[0.06] pt-2.5">
                          <button
                            onClick={() => openEditModal(s)}
                            aria-label={`Edit ${s.name}`}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#141428]/[0.05] py-2 text-[12px] font-semibold text-[#141428]/70 transition active:scale-[0.99]"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(s)}
                            aria-label={`Delete ${s.name}`}
                            disabled={deletingId === s.id}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-red-50 py-2 text-[12px] font-semibold text-red-600 transition active:scale-[0.99] disabled:opacity-50"
                          >
                            <Trash2 size={13} />
                            {deletingId === s.id ? "Deleting…" : "Delete"}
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
      </section>

      {/* EDIT MODAL */}
      {editingStudent && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setEditingStudent(null)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit student"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#0F172A]">Edit Student</h2>
              <button
                onClick={() => setEditingStudent(null)}
                aria-label="Close edit dialog"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {editError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-600">
                {editError}
              </div>
            )}

            <form onSubmit={handleUpdate} className="flex flex-col gap-4">
              <div>
                <label htmlFor="edit-name" className="text-sm font-semibold text-slate-700">
                  Name
                </label>
                <input
                  id="edit-name"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
              <div>
                <label htmlFor="edit-phone" className="text-sm font-semibold text-slate-700">
                  Phone
                </label>
                <input
                  id="edit-phone"
                  required
                  type="tel"
                  inputMode="numeric"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label htmlFor="edit-class" className="text-sm font-semibold text-slate-700">
                    Class
                  </label>
                  <input
                    id="edit-class"
                    required
                    value={editFormData.class}
                    onChange={(e) => setEditFormData({ ...editFormData, class: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>
                <div className="flex-1">
                  <label htmlFor="edit-degree" className="text-sm font-semibold text-slate-700">
                    Degree
                  </label>
                  <input
                    id="edit-degree"
                    required
                    value={editFormData.degree}
                    onChange={(e) => setEditFormData({ ...editFormData, degree: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="edit-status" className="text-sm font-semibold text-slate-700">
                  Status
                </label>
                <select
                  id="edit-status"
                  value={editFormData.status}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      status: e.target.value as "100%" | "50/50",
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                >
                  <option value="100%">100% Coming</option>
                  <option value="50/50">50/50 Chance</option>
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700">
                    Referred friends
                  </label>
                  <button
                    type="button"
                    onClick={addEditReferral}
                    className="rounded-lg bg-[#0F766E]/10 px-2.5 py-1 text-xs font-bold text-[#0F766E] transition hover:bg-[#0F766E]/20"
                  >
                    + Add
                  </button>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Names only. No phone number needed.
                </p>
                {editFormData.referrals.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">No referred friends yet.</p>
                ) : (
                  <div className="mt-2 flex flex-col gap-2">
                    {editFormData.referrals.map((referral, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          value={referral}
                          onChange={(e) => updateEditReferral(index, e.target.value)}
                          placeholder="Referred friend name"
                          aria-label={`Referred friend ${index + 1}`}
                          className="w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                        />
                        <button
                          type="button"
                          onClick={() => removeEditReferral(index)}
                          aria-label={`Remove referred friend ${index + 1}`}
                          className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={isUpdating}
                className="mt-2 w-full rounded-lg bg-[#0F766E] py-3 text-sm font-semibold text-white transition hover:bg-[#0d635c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUpdating ? "Updating..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
