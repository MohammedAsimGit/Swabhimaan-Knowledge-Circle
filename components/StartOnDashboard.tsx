"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const KEY = "swabhimaan:opened";

/**
 * A fresh open of the CRM (a new browser session) always lands on the
 * Dashboard. Later clicks inside the app are left alone.
 */
export default function StartOnDashboard() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let first = false;
    try {
      first = window.sessionStorage.getItem(KEY) === null;
      window.sessionStorage.setItem(KEY, "1");
    } catch {
      return;
    }
    if (first && pathname !== "/") {
      router.replace("/");
    }
  }, [pathname, router]);

  return null;
}
