import type { Metadata } from "next";
import { posterFont } from "@/components/lesson-deck/fonts";

export const metadata: Metadata = { title: "Past Progressive" };

export default function PastProgressiveLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${posterFont.variable} contents`}>{children}</div>;
}
