"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Loader2,
  Search,
  X,
} from "lucide-react";
import type { Student } from "@/components/StudentTable";
import { fetcher } from "@/lib/fetcher";

/** One mark per main student (`id`) and per friend (`id:index`). */
type Marks = Record<string, boolean>;

const keyFor = (id: string, index?: number) =>
  index === undefined ? id : `${id}:${index}`;

function PresentToggle({
  checked,
  onChange,
  label,
  size = "md",
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`flex items-center gap-2 rounded-full font-semibold transition active:scale-[0.98] ${
        size === "sm" ? "px-2.5 py-1.5 text-[11px]" : "px-3.5 py-2 text-[12.5px]"
      } ${
        checked
          ? "bg-[#0F766E] text-white shadow-[0_10px_20px_-14px_rgba(15,118,110,0.9)]"
          : "bg-[#141428]/[0.06] text-[#141428]/55"
      }`}
    >
      <span
        className={`grid place-items-center rounded-full ${
          size === "sm" ? "h-4 w-4" : "h-5 w-5"
        } ${checked ? "bg-white/25" : "bg-white"}`}
      >
        {checked ? <Check size={size === "sm" ? 10 : 13} strokeWidth={3} /> : null}
      </span>
      {checked ? "Present" : "Absent"}
    </button>
  );
}

export default function AttendancePage() {
  const [marks, setMarks] = useState<Marks>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<{
    main: number;
    referred: number;
    total: number;
  } | null>(null);

  const { data, isLoading, mutate } = useSWR<{
    success: boolean;
    data: Student[];
  }>("/api/students", fetcher, { keepPreviousData: true });

  const students = data?.data ?? [];
  const loading = isLoading && !data;

  // Start from the marks already saved in the database. This runs once per
  // student, so a refresh never wipes a mark the leader has just made.
  useEffect(() => {
    if (students.length === 0) return;
    setMarks((prev) => {
      const next = { ...prev };
      for (const student of students) {
        if (!(student.id in next)) next[student.id] = Boolean(student.isPresent);
        (student.referrals ?? []).forEach((referral, index) => {
          const key = keyFor(student.id, index);
          if (!(key in next)) next[key] = Boolean(referral.isPresent);
        });
      }
      return next;
    });
  }, [students]);

  const toggle = (key: string) =>
    setMarks((prev) => ({ ...prev, [key]: !prev[key] }));

  const query = searchTerm.trim().toLowerCase();
  const filtered = students.filter(
    (student) =>
      student.name.toLowerCase().includes(query) ||
      student.phone.includes(query) ||
      student.addedByLeader.toLowerCase().includes(query) ||
      (student.referrals ?? []).some((r) =>
        r.name.toLowerCase().includes(query)
      )
  );

  const presentCount = (student: Student) =>
    (marks[keyFor(student.id)] ? 1 : 0) +
    (student.referrals ?? []).filter(
      (_, index) => marks[keyFor(student.id, index)]
    ).length;

  const counts = useMemo(() => {
    let main = 0;
    let referred = 0;
    for (const student of students) {
      if (marks[keyFor(student.id)]) main += 1;
      (student.referrals ?? []).forEach((_, index) => {
        if (marks[keyFor(student.id, index)]) referred += 1;
      });
    }
    return { main, referred, total: main + referred };
  }, [students, marks]);

  const payload = () =>
    students.map((student) => ({
      _id: student.id,
      isPresent: Boolean(marks[keyFor(student.id)]),
      referrals: (student.referrals ?? []).map((referral, index) => ({
        name: referral.name,
        isPresent: Boolean(marks[keyFor(student.id, index)]),
      })),
    }));

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      });
      const body = await res.json();
      if (!res.ok || !body.success) {
        setError(body.error ?? "Failed to save attendance.");
        return false;
      }
      await mutate();
      return true;
    } catch {
      setError("Failed to save attendance.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const downloadCsv = () => {
    const cell = (value: string) => `"${String(value).replace(/"/g, '""')}"`;
    const status = (present: boolean) =>
      present ? "✅ PRESENT" : "❌ ABSENT";

    const headers = [
      "Student Name",
      "Phone",
      "Added By",
      "Main Status",
      "Referred Friends",
      "Referred Status",
    ];
    const rows = students.map((student) => {
      const friends = student.referrals ?? [];
      return [
        student.name,
        student.phone,
        student.addedByLeader,
        status(Boolean(marks[keyFor(student.id)])),
        friends.map((friend) => friend.name).join(", "),
        // The names are already in the column before this one, so list the
        // marks only, in the same order.
        friends
          .map((_, index) => status(Boolean(marks[keyFor(student.id, index)])))
          .join(", "),
      ]
        .map(cell)
        .join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\r\n");
    // The BOM keeps Excel from mangling the emojis.
    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "attendance.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const finishAndExport = async () => {
    const saved = await save();
    if (!saved) return;
    downloadCsv();
    setSummary(counts);
  };

  const saveButton = (label: string, hidden: string) => (
    <button
      type="button"
      onClick={save}
      disabled={saving || loading}
      className={`${hidden} items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {saving ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <CheckCircle2 size={16} />
      )}
      {label}
    </button>
  );

  const finishButton = (label: string, hidden: string) => (
    <button
      type="button"
      onClick={finishAndExport}
      disabled={saving || loading}
      className={`${hidden} items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#1e293b] disabled:cursor-not-allowed disabled:opacity-60`}
    >
      <Download size={16} />
      {label}
    </button>
  );

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-4 pb-28 pt-2 md:gap-5 md:p-6 md:pb-10 lg:p-8">
      {/* STICKY TOP — title, buttons, counts and search stay put. Only the
          student list below scrolls. */}
      <div className="sticky top-0 z-20 -mx-4 -mt-2 flex flex-col gap-2.5 bg-[#F6F5F2] px-4 pb-3 pt-2 md:-mx-6 md:-mt-6 md:gap-4 md:bg-[#E5E7EB] md:px-6 md:pb-4 md:pt-6 lg:-mx-8 lg:-mt-8 lg:px-8 lg:pt-8">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center md:gap-4">
          <div>
            <Link
              href="/students"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E] transition hover:text-[#0d635c]"
            >
              <ArrowLeft size={14} />
              Students
            </Link>
            <h1 className="mt-1.5 text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#141428] md:text-2xl md:tracking-tight md:text-[#0F172A]">
              Event Attendance
            </h1>
            <p className="mt-1 hidden text-[12.5px] leading-snug text-[#141428]/45 md:mt-1 md:block md:text-sm md:text-slate-500">
              Mark students as present for the Swabhimaan Knowledge Circle.
            </p>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            {saveButton("Save Attendance", "flex")}
            {finishButton("Finish & Export", "flex")}
          </div>
        </div>

        {/* MOBILE ACTIONS — always visible under the title */}
        <div className="grid grid-cols-2 gap-2 md:hidden">
          {saveButton("Save", "flex text-[12.5px]")}
          {finishButton("Finish & Export", "flex text-[12.5px]")}
        </div>

        {/* LIVE COUNTS + SEARCH */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between md:gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#0F766E]/10 px-3 py-1.5 text-[11.5px] font-bold text-[#0F766E]">
              {counts.main} students present
            </span>
            <span className="rounded-full bg-[#F59E0B]/15 px-3 py-1.5 text-[11.5px] font-bold text-[#B45309]">
              {counts.referred} friends present
            </span>
            <span className="rounded-full bg-[#0F172A] px-3 py-1.5 text-[11.5px] font-bold text-white">
              Total {counts.total}
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#141428]/35 md:left-3 md:text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search name, phone or leader..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full rounded-full border-0 bg-white py-3 pl-10 pr-4 text-[13px] shadow-[0_10px_25px_-24px_rgba(15,23,42,0.9)] transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 md:rounded-xl md:border md:border-slate-200 md:bg-slate-50 md:py-2 md:text-sm md:shadow-none md:focus:border-transparent md:focus:ring-[#0F766E]"
            />
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        ) : null}
      </div>

      {/* MOBILE LIST */}
      <div className="flex flex-col gap-2.5 md:hidden">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-[78px] animate-pulse rounded-[22px] bg-white/70"
            />
          ))
        ) : filtered.length === 0 ? (
          <div className="rounded-[22px] bg-white p-6 text-center text-sm text-slate-500">
            {students.length === 0
              ? "No students yet. Add students first."
              : "No students match your search."}
          </div>
        ) : (
          filtered.map((student) => {
            const friends = student.referrals ?? [];
            const isOpen = Boolean(expanded[student.id]);
            return (
              <div
                key={student.id}
                className="rounded-[22px] border border-[#141428]/[0.06] bg-white p-3.5 shadow-[0_10px_25px_-24px_rgba(15,23,42,0.8)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold text-[#141428]">
                      {student.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#141428]/45">
                      {student.phone} · {student.addedByLeader}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <PresentToggle
                      checked={Boolean(marks[keyFor(student.id)])}
                      onChange={() => toggle(keyFor(student.id))}
                      label={`Mark ${student.name} present`}
                    />
                  </div>
                </div>

                {friends.length > 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded((prev) => ({
                          ...prev,
                          [student.id]: !prev[student.id],
                        }))
                      }
                      aria-expanded={isOpen}
                      className="mt-2.5 flex w-full items-center justify-between gap-2 rounded-xl bg-[#F6F5F2] px-3 py-2 text-[11.5px] font-semibold text-[#141428]/60"
                    >
                      <span>
                        {friends.length} referred{" "}
                        {friends.length === 1 ? "friend" : "friends"}
                      </span>
                      <ChevronDown
                        size={15}
                        className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {isOpen ? (
                      <div className="mt-2 flex flex-col gap-2">
                        {friends.map((friend, index) => (
                          <div
                            key={`${student.id}-${index}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-[#141428]/[0.06] px-3 py-2"
                          >
                            <span className="min-w-0 truncate text-[12.5px] font-medium text-[#141428]">
                              {friend.name}
                            </span>
                            <PresentToggle
                              size="sm"
                              checked={Boolean(marks[keyFor(student.id, index)])}
                              onChange={() => toggle(keyFor(student.id, index))}
                              label={`Mark ${friend.name} present`}
                            />
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <p className="mt-2.5 text-[11px] text-[#141428]/35">
                    No referred friends.
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* DESKTOP TABLE */}
      <section className="hidden rounded-3xl border border-slate-100 bg-white shadow-sm md:block">
        <div className="overflow-x-auto p-2">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/60 text-xs uppercase text-slate-500">
              <tr>
                <th className="rounded-tl-xl px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Referred Friends</th>
                <th className="rounded-tr-xl px-6 py-4 text-center">
                  Attending
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, row) => (
                  <tr key={row} className="border-b border-slate-50 last:border-0">
                    {Array.from({ length: 4 }).map((__, cell) => (
                      <td key={cell} className="px-6 py-4">
                        <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200/70" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-slate-500">
                    {students.length === 0
                      ? "No students yet. Add students first."
                      : "No students match your search."}
                  </td>
                </tr>
              ) : (
                filtered.map((student) => {
                  const friends = student.referrals ?? [];
                  return (
                    <tr
                      key={student.id}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/40"
                    >
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[#0F172A]">
                          {student.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {student.addedByLeader}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <PresentToggle
                          checked={Boolean(marks[keyFor(student.id)])}
                          onChange={() => toggle(keyFor(student.id))}
                          label={`Mark ${student.name} present`}
                        />
                      </td>
                      <td className="px-6 py-4">
                        {friends.length === 0 ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : (
                          <div className="flex flex-col gap-1.5">
                            {friends.map((friend, index) => (
                              <div
                                key={`${student.id}-${index}`}
                                className="flex w-[220px] items-center justify-between gap-2 rounded-full bg-slate-50 py-1 pl-3 pr-1"
                              >
                                <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-slate-700">
                                  {friend.name}
                                </span>
                                <PresentToggle
                                  size="sm"
                                  checked={Boolean(
                                    marks[keyFor(student.id, index)]
                                  )}
                                  onChange={() =>
                                    toggle(keyFor(student.id, index))
                                  }
                                  label={`Mark ${friend.name} present`}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="rounded-lg bg-[#0F766E]/10 px-2.5 py-1 text-sm font-bold text-[#0F766E]">
                          {presentCount(student)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SUCCESS MODAL */}
      {summary ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0B1020]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => setSummary(null)}
              aria-label="Close"
              className="float-right -mr-1 -mt-1 grid h-8 w-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100"
            >
              <X size={16} />
            </button>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#0F766E]/10 text-[#0F766E]">
              <CheckCircle2 size={28} />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
              Attendance Saved!
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {summary.main} Students and {summary.referred} Referred friends
              attended.
            </p>
            <p className="mt-3 text-2xl font-bold text-[#0F766E]">
              Total: {summary.total}
            </p>
            <button
              type="button"
              onClick={() => setSummary(null)}
              className="mt-5 w-full rounded-xl bg-[#0F766E] py-3 text-sm font-semibold text-white transition hover:bg-[#0d635c]"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
