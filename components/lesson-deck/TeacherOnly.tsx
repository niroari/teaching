"use client";

import { Lock } from "lucide-react";
import ThemeToggle from "@/components/site/ThemeToggle";
import { EmptyState } from "@/components/site/ui";
import { useVisibility } from "@/lib/context/VisibilityContext";

/** Notes and answers open only for the teacher's account, even when the lesson itself is published. */
export default function TeacherOnly({ children }: { children: React.ReactNode }) {
  const { bypass } = useVisibility();
  if (bypass) return children;
  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-canvas p-4 text-fg">
      <ThemeToggle className="self-end" />
      <EmptyState icon={<Lock className="h-5 w-5" strokeWidth={1.75} />} title="הדף הזה מיועד למורה" />
    </div>
  );
}
