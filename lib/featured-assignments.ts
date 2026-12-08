// Assignments pinned to the top of the home page and their subject hub
// until the due date. Each one shows only if its content item is visible
// to students (lib/content-registry.ts), and disappears on its own after
// the end of its due date.

import type { Subject } from "@/lib/content-registry";

export interface FeaturedAssignment {
  /** Id in CONTENT_ITEMS: the card shows only while this item is visible. */
  contentId: string;
  subject: Subject;
  href: string;
  title: string;
  description: string;
  /** Last day to submit, YYYY-MM-DD. The card stays up until that day ends. */
  dueDate: string;
}

export const FEATURED_ASSIGNMENTS: FeaturedAssignment[] = [
  {
    contentId: "earth.mission",
    subject: "earth",
    href: "/earth-sciences/mission",
    title: "עבודת חקר: משימת בית חדש",
    description:
      "עבודה בזוגות על יחידה 1: בוחרים יעד ליישוב בחלל, חוקרים אותו ומגישים דו״ח לסוכנות החלל. העבודה נשמרת אוטומטית ומוגשת אונליין.",
    dueDate: "2026-12-18",
  },
];

/** The due date as a local date (midnight at the start of that day). */
export function dueDay(a: FeaturedAssignment): Date {
  const [y, m, d] = a.dueDate.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Whole days from today until the due date: 0 on the due day itself, negative after it. */
export function daysLeft(a: FeaturedAssignment, now: Date): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((dueDay(a).getTime() - today.getTime()) / 86_400_000);
}

export function activeFeaturedAssignments(now: Date, subject?: Subject): FeaturedAssignment[] {
  return FEATURED_ASSIGNMENTS.filter((a) => (!subject || a.subject === subject) && daysLeft(a, now) >= 0);
}
