"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, HelpCircle, UserPlus, Users } from "lucide-react";
import AddStudentDrawer from "@/components/AddStudentDrawer";
import StudentTable, { type Student } from "@/components/StudentTable";

function iconForLeader(name: string) {
  return name.charAt(0).toUpperCase();
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [leaderCount, setLeaderCount] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [studentsRes, leadersRes] = await Promise.all([
        fetch("/api/students", { cache: "no-store" }),
        fetch("/api/leaders", { cache: "no-store" }),
      ]);
      const data = await studentsRes.json();
      const leadersData = await leadersRes.json();
      if (data.success) setStudents(data.data);
      if (leadersData.success) setLeaderCount(leadersData.data.length);
    } catch (error) {
      console.error("Failed to fetch students", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const total = students.length;
  const confirmed100 = students.filter((s) => s.status === "100%").length;
  const confirmed50 = students.filter((s) => s.status === "50/50").length;

  const leadersData = students.reduce<Record<string, Student[]>>((acc, student) => {
    const leader = student.addedByLeader;
    if (!acc[leader]) acc[leader] = [];
    acc[leader].push(student);
    return acc;
  }, {});
  const leaderEntries = Object.entries(leadersData).sort((a, b) => b[1].length - a[1].length);

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-5 p-4 pb-10 md:p-6 lg:p-8">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#0F766E]">
            Students
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
            Student Registration
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Every phone number can only be registered once.
          </p>
        </div>
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-px hover:bg-[#0d635c] active:translate-y-0 md:w-auto"
        >
          <UserPlus size={18} />
          Add Students
        </button>
      </div>

      {/* TOP STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-5">
        <div className="flex flex-col justify-between rounded-3xl bg-[#0F766E] p-5 text-white shadow-sm md:p-6">
          <div className="mb-4 flex items-start justify-between">
            <h3 className="text-sm font-medium text-teal-100">Total Registered</h3>
            <div className="rounded-lg bg-white/20 p-2">
              <Users size={18} />
            </div>
          </div>
          <div className="text-3xl font-bold leading-none md:text-4xl">
            {loading ? "—" : total}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-[#F59E0B] p-5 text-white shadow-sm md:p-6">
          <div className="mb-4 flex items-start justify-between">
            <h3 className="text-sm font-medium text-orange-100">100% Confirmed</h3>
            <div className="rounded-lg bg-white/20 p-2">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="text-3xl font-bold leading-none md:text-4xl">
            {loading ? "—" : confirmed100}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-[#0284C7] p-5 text-white shadow-sm md:p-6">
          <div className="mb-4 flex items-start justify-between">
            <h3 className="text-sm font-medium text-blue-100">50/50 Chance</h3>
            <div className="rounded-lg bg-white/20 p-2">
              <HelpCircle size={18} />
            </div>
          </div>
          <div className="text-3xl font-bold leading-none md:text-4xl">
            {loading ? "—" : confirmed50}
          </div>
        </div>
      </div>

      {/* LEADER CARDS */}
      <section>
        <div className="mb-3 flex items-baseline justify-between md:mb-4">
          <h2 className="text-lg font-bold text-[#0F172A]">Mobilization by Leader</h2>
          <span className="text-xs font-medium text-slate-500">
            {leaderEntries.length}/{leaderCount || "—"} active
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 md:gap-4">
          {loading ? (
            <div className="col-span-full rounded-2xl bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
              Loading...
            </div>
          ) : leaderEntries.length === 0 ? (
            <div className="col-span-full rounded-2xl bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
              No students added yet.
            </div>
          ) : (
            leaderEntries.map(([leader, leaderStudents]) => (
              <div
                key={leader}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-xs font-bold text-white">
                    {iconForLeader(leader)}
                  </span>
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-bold text-[#0F172A] md:text-base">
                      {leader}
                    </h4>
                    <p className="text-xs text-slate-500">Students</p>
                  </div>
                </div>
                <div className="shrink-0 rounded-xl bg-[#0F766E]/10 px-3 py-1 text-lg font-bold text-[#0F766E] md:px-4 md:py-2 md:text-xl">
                  {leaderStudents.length}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* MASTER LIST — search, table/cards, export, edit & delete */}
      <StudentTable students={students} onRefresh={fetchData} loading={loading} />

      <AddStudentDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStudentAdded={fetchData}
      />
    </div>
  );
}
