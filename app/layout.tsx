import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";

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
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
