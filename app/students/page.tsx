"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  HelpCircle,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import AddStudentDrawer from "@/components/AddStudentDrawer";
import Skeleton from "@/components/Skeleton";
import StudentTable, { type Student } from "@/components/StudentTable";
import { fetcher } from "@/lib/fetcher";

function iconForLeader(name: string) {
  return name.charAt(0).toUpperCase();
}

export default function StudentsPage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // SWR shows cached data at once, then refreshes it in the background.
  const {
    data: studentsData,
    isLoading: studentsLoading,
    mutate: mutateStudents,
  } = useSWR<{ success: boolean; data: Student[] }>("/api/students", fetcher, {
    keepPreviousData: true,
    revalidateOnFocus: true,
  });
  const { data: leadersResponse, mutate: mutateLeaders } = useSWR<{
    success: boolean;
    data: unknown[];
  }>("/api/leaders", fetcher);

  const students = studentsData?.data ?? [];
  const leaderCount = leadersResponse?.data?.length ?? 0;
  const loading = studentsLoading && !studentsData;

  const refresh = useCallback(async () => {
    await Promise.all([mutateStudents(), mutateLeaders()]);
  }, [mutateStudents, mutateLeaders]);

  // A referral is a real person at the event, so it counts in the totals.
  const referralCount = (s: Student) => s.referrals?.length ?? 0;
  const total = students.reduce((acc, s) => acc + 1 + referralCount(s), 0);
  const confirmed100 = students.filter((s) => s.status === "100%").length;
  const confirmed50 = students.filter((s) => s.status === "50/50").length;

  const leadersData = students.reduce<Record<string, { mob: number; main: number }>>(
    (acc, student) => {
      const leader = student.addedByLeader;
      if (!acc[leader]) acc[leader] = { mob: 0, main: 0 };
      acc[leader].main += 1;
      acc[leader].mob += 1 + referralCount(student);
      return acc;
    },
    {}
  );
  const leaderEntries = Object.entries(leadersData).sort(
    (a, b) => b[1].mob - a[1].mob
  );

  const exportToCSV = () => {
    if (students.length === 0) {
      window.alert("No data to export");
      return;
    }

    const headers = [
      "Name",
      "Phone",
      "Class",
      "Degree",
      "Status",
      "Added By",
      "Referred Friends",
      "Referred Count",
    ];
    const escape = (value: string) => `"${String(value).replace(/"/g, '""')}"`;
    const csvData = students.map((s) =>
      [
        s.name,
        s.phone,
        s.class,
        s.degree,
        s.status,
        s.addedByLeader,
        (s.referrals ?? []).map((r) => r.name).join("; "),
        String(referralCount(s)),
      ]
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
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-4 pb-28 pt-2 md:gap-5 md:p-6 md:pb-10 lg:p-8">
      {/* STICKY TOP — header, add button, stats and search stay put while the list scrolls */}
      <div className="sticky top-0 z-20 -mx-4 -mt-2 flex flex-col gap-3 bg-[#F6F5F2] px-4 pb-3 pt-2 md:-mx-6 md:-mt-6 md:gap-4 md:bg-[#E5E7EB] md:px-6 md:pb-4 md:pt-6 lg:-mx-8 lg:-mt-8 lg:px-8 lg:pt-8">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center md:gap-4">
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#0F766E] md:text-[10.5px] md:font-semibold md:tracking-[0.22em]">
              Students
            </p>
            <h1 className="mt-1 text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#141428] md:text-2xl md:tracking-tight md:text-[#0F172A]">
              Student Registration
            </h1>
            <p className="mt-1 text-[12.5px] leading-snug text-[#141428]/45 md:mt-1 md:text-sm md:text-slate-500">
              Every phone number can only be registered once.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row md:items-center md:gap-3">
            <Link
              href="/students/attendance"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-5 py-3.5 text-[13px] font-semibold text-[#0F172A] shadow-[0_16px_30px_-18px_rgba(245,158,11,0.9)] transition-all active:scale-[0.99] md:w-auto md:rounded-xl md:py-3 md:text-sm md:shadow-md md:hover:-translate-y-px md:hover:bg-[#FBBF24] md:active:translate-y-0"
            >
              <ClipboardCheck size={18} />
              Take Attendance
            </Link>
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F766E] px-5 py-3.5 text-[13px] font-semibold text-white shadow-[0_16px_30px_-18px_rgba(15,118,110,0.9)] transition-all active:scale-[0.99] md:w-auto md:rounded-xl md:py-3 md:text-sm md:shadow-md md:hover:-translate-y-px md:hover:bg-[#0d635c] md:active:translate-y-0"
            >
              <UserPlus size={18} />
              Add Students
            </button>
          </div>
        </div>

        {/* TOP STATS — compact pastel tiles on mobile, brand cards on desktop */}
        <div className="grid grid-cols-3 gap-2 md:gap-5">
          <div className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#D8D2FA] p-3.5 text-[#141428] md:mb-0 md:gap-0 md:rounded-3xl md:bg-[#0F766E] md:p-6 md:text-white md:shadow-sm">
            <div className="flex items-start justify-between md:mb-4">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#141428]/55 md:hidden">
                Total
              </h3>
              <h3 className="hidden text-sm font-medium text-teal-100 md:block">
                Total Registered
              </h3>
              <div className="hidden rounded-lg bg-white/20 p-2 md:block">
                <Users size={18} />
              </div>
            </div>
            <div className="text-[26px] font-bold leading-none tracking-[-0.03em] md:text-3xl md:tracking-normal lg:text-4xl">
              {loading ? "—" : total}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#FBCE86] p-3.5 text-[#141428] md:gap-0 md:rounded-3xl md:bg-[#F59E0B] md:p-6 md:text-white md:shadow-sm">
            <div className="flex items-start justify-between md:mb-4">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#141428]/55 md:hidden">
                100%
              </h3>
              <h3 className="hidden text-sm font-medium text-orange-100 md:block">
                100% Confirmed
              </h3>
              <div className="hidden rounded-lg bg-white/20 p-2 md:block">
                <CheckCircle2 size={18} />
              </div>
            </div>
            <div className="text-[26px] font-bold leading-none tracking-[-0.03em] md:text-3xl md:tracking-normal lg:text-4xl">
              {loading ? "—" : confirmed100}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#C6DDF7] p-3.5 text-[#141428] md:gap-0 md:rounded-3xl md:bg-[#0284C7] md:p-6 md:text-white md:shadow-sm">
            <div className="flex items-start justify-between md:mb-4">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#141428]/55 md:hidden">
                50/50
              </h3>
              <h3 className="hidden text-sm font-medium text-blue-100 md:block">
                50/50 Chance
              </h3>
              <div className="hidden rounded-lg bg-white/20 p-2 md:block">
                <HelpCircle size={18} />
              </div>
            </div>
            <div className="text-[26px] font-bold leading-none tracking-[-0.03em] md:text-3xl md:tracking-normal lg:text-4xl">
              {loading ? "—" : confirmed50}
            </div>
          </div>
        </div>

        {/* SEARCH + EXPORT */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center md:justify-end md:gap-3">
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

      {/* LEADER CARDS */}
      <section>
        <div className="mb-2.5 flex items-baseline justify-between md:mb-4">
          <h2 className="text-[17px] font-bold tracking-[-0.01em] text-[#141428] md:text-lg md:tracking-normal md:text-[#0F172A]">
            Mobilization by Leader
          </h2>
          <span className="text-[11px] font-semibold text-[#141428]/40 md:text-xs md:font-medium md:text-slate-500">
            {leaderEntries.length}/{leaderCount || "—"} active
          </span>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-[58px] min-w-[150px] shrink-0 snap-start md:h-[86px] md:min-w-0 md:shrink"
              />
            ))
          ) : leaderEntries.length === 0 ? (
            <div className="w-full rounded-[20px] bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
              No students added yet.
            </div>
          ) : (
            leaderEntries.map(([leader, leaderStats]) => (
              <div
                key={leader}
                className="flex min-w-[150px] shrink-0 snap-start items-center justify-between gap-2 rounded-[20px] border border-[#141428]/[0.06] bg-white p-3 shadow-[0_10px_25px_-24px_rgba(15,23,42,0.8)] md:min-w-0 md:shrink md:gap-3 md:rounded-2xl md:border-slate-100 md:p-5 md:shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-2 md:gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-[11px] font-bold text-white md:h-9 md:w-9 md:text-xs">
                    {iconForLeader(leader)}
                  </span>
                  <div className="min-w-0">
                    <h4 className="truncate text-[12.5px] font-bold text-[#141428] md:text-base md:text-[#0F172A]">
                      {leader}
                    </h4>
                    <p className="hidden text-xs text-slate-500 md:block">
                      {leaderStats.main}{" "}
                      {leaderStats.main === 1 ? "student" : "students"}
                      {leaderStats.mob > leaderStats.main
                        ? ` + ${leaderStats.mob - leaderStats.main} referred`
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 rounded-lg bg-[#0F766E]/10 px-2 py-0.5 text-[15px] font-bold text-[#0F766E] md:rounded-xl md:px-4 md:py-2 md:text-xl">
                  {leaderStats.mob}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* MASTER LIST — table on desktop, thin expandable rows on mobile */}
      <StudentTable
        students={students}
        onRefresh={refresh}
        loading={loading}
        searchTerm={searchTerm}
      />

      <AddStudentDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStudentAdded={refresh}
      />
    </div>
  );
}
