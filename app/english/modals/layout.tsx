import type { Metadata } from "next";
import { posterFont } from "@/components/lesson-deck/fonts";

export const metadata: Metadata = { title: "Modals: can, could, may, might" };

export default function ModalsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${posterFont.variable} contents`}>{children}</div>;
}
