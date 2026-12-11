"use client";

import Link from "next/link";
import { ArrowUpRight, Users, UserRound } from "lucide-react";

interface AttendanceStudent {
  isPresent?: boolean;
  referrals?: { isPresent?: boolean }[];
}

interface AttendanceSummaryProps {
  students: AttendanceStudent[];
  /** Only show the card while an event is marked active. */
  hasEvent: boolean;
}

/**
 * Live attendance card for the home screen. It reads the student list the
 * page already loads, so it refreshes whenever that list refreshes.
 */
export default function AttendanceSummary({
  students,
  hasEvent,
}: AttendanceSummaryProps) {
  const mainTotal = students.length;
  const friendsTotal = students.reduce(
    (acc, student) => acc + (student.referrals?.length ?? 0),
    0
  );
  const totalInvited = mainTotal + friendsTotal;

  const mainPresent = students.filter((student) => student.isPresent).length;
  const friendsPresent = students.reduce(
    (acc, student) =>
      acc + (student.referrals ?? []).filter((r) => r.isPresent).length,
    0
  );
  const totalPresent = mainPresent + friendsPresent;
  const totalAbsent = Math.max(0, totalInvited - totalPresent);
  const percentage =
    totalInvited === 0
      ? 0
      : Math.round((totalPresent / totalInvited) * 1000) / 10;
  const barWidth = Math.min(100, Math.max(0, percentage));

  if (!hasEvent || students.length === 0) {
    return (
      <section className="rounded-[26px] border border-dashed border-[#141428]/15 bg-white/70 p-5 text-center md:rounded-3xl md:border-slate-200 md:p-8">
        <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#0F766E] md:text-[10.5px] md:font-semibold md:tracking-[0.22em]">
          Live Event Attendance
        </p>
        <p className="mt-2 text-[12.5px] text-[#141428]/50 md:text-sm md:text-slate-500">
          No attendance data available yet.
        </p>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-[26px] border border-[#141428]/[0.07] bg-white shadow-[0_18px_40px_-34px_rgba(15,23,42,0.7)] md:rounded-3xl md:border-slate-100 md:shadow-sm">
      <div className="p-4 md:p-7">
        {/* TITLE */}
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#0F766E] md:text-[10.5px] md:font-semibold md:tracking-[0.22em]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F766E]/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0F766E]" />
            </span>
            Live Event Attendance
          </p>
          <Link
            href="/students/attendance"
            aria-label="Open the attendance screen"
            className="flex items-center gap-1 rounded-full bg-[#0F766E] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white transition hover:bg-[#0d635c] active:scale-95 md:px-3.5 md:py-2 md:text-[10.5px]"
          >
            Mark
            <ArrowUpRight size={13} strokeWidth={3} />
          </Link>
        </div>

        <div className="mt-3 flex flex-col gap-4 md:mt-5 md:grid md:grid-cols-[210px_1fr] md:items-start md:gap-6">
          {/* TOTAL PRESENT */}
          <div>
            <div className="flex items-end gap-2">
              <span className="text-[38px] font-bold leading-none tracking-[-0.03em] text-[#141428] md:text-5xl md:text-[#0F172A]">
                {totalPresent}
              </span>
              <span className="pb-1 text-[11.5px] font-semibold text-[#141428]/40 md:pb-1.5 md:text-sm md:text-slate-500">
                Present
              </span>
            </div>
            <p className="mt-2 inline-flex rounded-full bg-[#0F766E]/10 px-2.5 py-1 text-[11px] font-bold text-[#0F766E] md:mt-3 md:px-3 md:py-1.5 md:text-[12.5px]">
              {percentage.toFixed(1)}% Turnout
            </p>
            <p className="mt-2 text-[11px] text-[#141428]/40 md:mt-3 md:text-xs md:text-slate-500">
              {totalPresent} of {totalInvited} invited attended
            </p>
          </div>

          {/* METRICS */}
          <div className="flex flex-col gap-3 md:gap-4">
            <div className="grid grid-cols-2 gap-2.5 md:gap-4">
              <div className="rounded-2xl bg-[#0F766E]/[0.07] p-3 md:p-4">
                <div className="flex items-center gap-1.5 text-[#0F766E]">
                  <Users size={13} />
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] md:text-[10.5px]">
                    Main Students
                  </p>
                </div>
                <p className="mt-2 text-[19px] font-bold leading-none text-[#141428] md:mt-2.5 md:text-2xl md:text-[#0F172A]">
                  {mainPresent}
                  <span className="text-[11.5px] font-semibold text-[#141428]/35 md:text-base">
                    {" "}
                    / {mainTotal}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl bg-[#F59E0B]/[0.12] p-3 md:p-4">
                <div className="flex items-center gap-1.5 text-[#B45309]">
                  <UserRound size={13} />
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] md:text-[10.5px]">
                    Referred Friends
                  </p>
                </div>
                <p className="mt-2 text-[19px] font-bold leading-none text-[#141428] md:mt-2.5 md:text-2xl md:text-[#0F172A]">
                  {friendsPresent}
                  <span className="text-[11.5px] font-semibold text-[#141428]/35 md:text-base">
                    {" "}
                    / {friendsTotal}
                  </span>
                </p>
              </div>
            </div>

            {/* PROGRESS */}
            <div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#141428]/[0.07] md:h-3">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#14B8A6] transition-all duration-500"
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10.5px] font-semibold text-[#141428]/40 md:text-xs md:text-slate-500">
                <span>Attendance</span>
                <span>{percentage.toFixed(1)}%</span>
              </div>
            </div>

            {/* INVITED / ABSENT */}
            <div className="grid grid-cols-2 gap-2.5 border-t border-[#141428]/[0.06] pt-3 md:gap-4 md:pt-4">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#141428]/35 md:text-[10px]">
                  Total Invited
                </p>
                <p className="mt-0.5 text-[16px] font-bold text-[#141428] md:text-xl md:text-[#0F172A]">
                  {totalInvited}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#B45309]/70 md:text-[10px]">
                  Total Absent
                </p>
                <p className="mt-0.5 text-[16px] font-bold text-[#C2410C] md:text-xl">
                  {totalAbsent}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
