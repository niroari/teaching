"use client";

import { usePathname } from "next/navigation";

const SHARED = "/share/on-the-board";

/** The lesson is served twice: inside the site, and as an open link for other teachers. */
export function useLessonBase() {
  const shared = (usePathname() ?? "").startsWith(SHARED);
  return { shared, base: shared ? SHARED : "/enrichment/on-the-board" };
}
