"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, ClipboardList } from "lucide-react";
import { Badge, btn } from "@/components/site/ui";
import { useVisibility } from "@/lib/context/VisibilityContext";
import type { Subject } from "@/lib/content-registry";
import { activeFeaturedAssignments, daysLeft, dueDay, type FeaturedAssignment } from "@/lib/featured-assignments";

function dueLabel(a: FeaturedAssignment) {
  return dueDay(a).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" });
}

function leftLabel(days: number) {
  if (days === 0) return "היום אחרון להגשה";
  if (days === 1) return "נשאר יום אחד";
  return `נשארו ${days} ימים`;
}

function FeaturedAssignmentCard({ a, now }: { a: FeaturedAssignment; now: Date }) {
  const days = daysLeft(a, now);
  const urgent = days <= 2;
  return (
    <section
      data-subject={a.subject}
      aria-label="עבודה להגשה"
      className="rounded-lg border border-line border-s-4 border-s-accent bg-card p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <ClipboardList className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              עבודה להגשה
            </Badge>
            <Badge tone={urgent ? "warning" : "neutral"}>
              <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              להגשה עד {dueLabel(a)} · {leftLabel(days)}
            </Badge>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-fg">{a.title}</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-fg-muted">{a.description}</p>
        </div>
        <Link href={a.href} className={`${btn.primary} shrink-0 self-start sm:self-center`}>
          לכניסה למשימה
          <ArrowRight className="h-4 w-4 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden />
        </Link>
      </div>
    </section>
  );
}

/** Assignments due soon, pinned above the page content. Renders nothing when there are none. */
export default function FeaturedAssignments({ subject, className = "" }: { subject?: Subject; className?: string }) {
  const { loading, canSee } = useVisibility();
  // Visibility always loads in the browser, so the date below is never read during the server render.
  if (loading) return null;
  const now = new Date();
  const items = activeFeaturedAssignments(now, subject).filter((a) => canSee(a.contentId));
  if (items.length === 0) return null;

  return (
    <div className={`space-y-4 ${className}`}>
      {items.map((a) => (
        <FeaturedAssignmentCard key={a.contentId} a={a} now={now} />
      ))}
    </div>
  );
}
