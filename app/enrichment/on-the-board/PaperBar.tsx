"use client";

import Link from "next/link";
import ThemeToggle from "@/components/site/ThemeToggle";
import { useLessonBase } from "./useLessonBase";
import styles from "./paper.module.css";

/** Top line of the printable pages. Not printed. */
export default function PaperBar({ children }: { children?: React.ReactNode }) {
  const { base } = useLessonBase();
  return (
    <nav className={styles.bar}>
      <Link href={base}>למצגת</Link>
      {children}
      <button type="button" onClick={() => window.print()}>
        הדפסה
      </button>
      <ThemeToggle className={styles.theme} />
    </nav>
  );
}
