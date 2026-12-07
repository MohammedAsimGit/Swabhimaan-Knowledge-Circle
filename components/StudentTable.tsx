"use client";

import { useState } from "react";
import {
  Download,
  GraduationCap,
  Pencil,
  Phone,
  Search,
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
  createdAt?: string;
}

type EditForm = {
  name: string;
  phone: string;
  class: string;
  degree: string;
  status: "100%" | "50/50";
  addedByLeader: string;
};

const EMPTY_EDIT: EditForm = {
  name: "",
  phone: "",
  class: "",
  degree: "",
  status: "100%",
  addedByLeader: "",
};

function iconForLeader(name: string) {
  return name.charAt(0).toUpperCase();
}

interface StudentTableProps {
  students: Student[];
  onRefresh: () => void | Promise<void>;
  loading?: boolean;
}

export default function StudentTable({
  students,
  onRefresh,
  loading = false,
}: StudentTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editFormData, setEditFormData] = useState<EditForm>(EMPTY_EDIT);
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const total = students.length;
  const query = searchTerm.trim().toLowerCase();
  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query) ||
      s.phone.includes(query) ||
      s.addedByLeader.toLowerCase().includes(query)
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
    });
    setEditError("");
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
        body: JSON.stringify(editFormData),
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

  /* ------------------------------ export ------------------------------ */

  const exportToCSV = () => {
    if (students.length === 0) {
      window.alert("No data to export");
      return;
    }

    const headers = ["Name", "Phone", "Class", "Degree", "Status", "Added By"];
    const escape = (value: string) => `"${String(value).replace(/"/g, '""')}"`;
    const csvData = students.map((s) =>
      [s.name, s.phone, s.class, s.degree, s.status, s.addedByLeader]
        .map(escape)
        .join(",")
    );
    const csvContent = [headers.join(","), ...csvData].join("\r\n");

    // The BOM keeps Excel from mangling non-ASCII names.
    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "swabhimaan_students.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center md:gap-3">
            <div className="relative w-full sm:w-72">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#141428]/35 md:left-3 md:text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search name, phone or leader..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-full border-0 bg-white py-3 pl-10 pr-4 text-[13px] shadow-[0_10px_25px_-24px_rgba(15,23,42,0.9)] transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 md:rounded-xl md:border md:border-slate-200 md:bg-slate-50 md:py-2 md:text-sm md:shadow-none md:focus:border-transparent md:focus:ring-[#0F766E]"
              />
            </div>
            <button
              onClick={exportToCSV}
              className="flex items-center justify-center gap-2 rounded-full bg-[#0B1020] px-4 py-3 text-[12.5px] font-semibold text-white transition-all active:scale-[0.99] md:rounded-xl md:border md:border-slate-300 md:bg-white md:py-2 md:text-sm md:text-slate-700 md:shadow-sm md:hover:bg-slate-50"
            >
              <Download size={16} />
              Export CSV
            </button>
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
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Loading...
                  </td>
                </tr>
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
                    <td className="px-6 py-4 font-semibold text-[#0F172A]">{s.name}</td>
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

        {/* MOBILE CARDS */}
        <div className="flex flex-col gap-2.5 p-0 pt-1 md:hidden">
          {loading ? (
            <div className="py-4 text-center text-sm text-slate-500">Loading...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="rounded-[22px] bg-white p-6 text-center text-[13px] text-[#141428]/45">
              {total === 0
                ? "No students found. Add the first one from the dashboard."
                : "No students match your search."}
            </div>
          ) : (
            filteredStudents.map((s) => (
              <div
                key={s.id}
                className="flex flex-col gap-2 rounded-[22px] bg-white p-4 shadow-[0_14px_35px_-30px_rgba(15,23,42,0.9)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-[14.5px] font-bold tracking-[-0.01em] text-[#141428]">
                    {s.name}
                  </h4>
                  <div className="flex shrink-0 items-center gap-1">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-bold ${
                        s.status === "100%"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {s.status}
                    </span>
                    <button
                      onClick={() => openEditModal(s)}
                      aria-label={`Edit ${s.name}`}
                      className="grid h-8 w-8 place-items-center rounded-full bg-[#141428]/[0.05] text-[#141428]/70"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(s)}
                      aria-label={`Delete ${s.name}`}
                      disabled={deletingId === s.id}
                      className="grid h-8 w-8 place-items-center rounded-full bg-[#141428]/[0.05] text-red-500 disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#141428]/65">
                  <Phone size={13} className="text-[#141428]/30" /> {s.phone}
                </p>
                <p className="flex items-center gap-1.5 text-[11.5px] text-[#141428]/45">
                  <GraduationCap size={13} className="text-[#141428]/30" /> {s.class} • {s.degree}
                </p>
                <div className="mt-1.5 flex items-center gap-2 border-t border-[#141428]/[0.06] pt-2.5">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F172A] text-[10px] font-bold text-white">
                    {iconForLeader(s.addedByLeader)}
                  </div>
                  <span className="text-[11px] text-[#141428]/45">Added by {s.addedByLeader}</span>
                </div>
              </div>
            ))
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
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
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
