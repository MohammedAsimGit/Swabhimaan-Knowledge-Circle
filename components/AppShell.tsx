"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import StartOnDashboard from "@/components/StartOnDashboard";

/**
 * Keeps the sidebar out of the way on the login screen and keeps the rest of
 * the app inside the same padded shell it had before.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/login") {
    return <main className="min-h-[100dvh]">{children}</main>;
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#F6F5F2] md:flex-row md:gap-5 md:bg-[#E5E7EB] md:p-6">
      <StartOnDashboard />
      <Sidebar />
      <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
