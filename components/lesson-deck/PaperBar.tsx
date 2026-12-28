"use client";

import Link from "next/link";
import ThemeToggle from "@/components/site/ThemeToggle";
import { btn } from "@/components/site/ui";
import { useVisibility } from "@/lib/context/VisibilityContext";

/** Top line of the printable pages. Not printed. */
export default function PaperBar({ path, shared, children }: { path: string; shared?: boolean; children?: React.ReactNode }) {
  const { bypass } = useVisibility();
  const links = [
    ["", "למצגת"],
    ["/worksheet", "דף עבודה"],
    ...(bypass && !shared
      ? [
          ["/key", "מפתח תשובות"],
          ["/slides", "כל השקפים"],
        ]
      : []),
  ];
  return (
    <nav dir="rtl" className="flex flex-wrap items-center gap-2 px-4 py-3 text-fg print:hidden">
      <button type="button" className={btn.primary} onClick={() => window.print()}>
        הדפסה או שמירה כ־PDF
      </button>
      {links.map(([to, label]) => (
        <Link key={to} href={`${path}${to}`} className={btn.ghost}>
          {label}
        </Link>
      ))}
      <div className="ms-auto flex items-center gap-2">
        {children}
        <ThemeToggle />
      </div>
    </nav>
  );
}
