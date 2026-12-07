import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Swabhimaan CRM — Knowledge Circle",
  description:
    "Internal student registration CRM for the Swabhimaan Knowledge Circle, 13 December 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-[#F6F5F2] md:bg-[#E5E7EB]">
        <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#F6F5F2] md:flex-row md:gap-5 md:bg-[#E5E7EB] md:p-6">
          <Sidebar />
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
