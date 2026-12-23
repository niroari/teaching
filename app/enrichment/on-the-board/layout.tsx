import type { Metadata } from "next";
import { Karantina, Miriam_Libre } from "next/font/google";

const karantina = Karantina({
  subsets: ["hebrew", "latin"],
  weight: ["400", "700"],
  variable: "--font-board",
  display: "swap",
});

const miriam = Miriam_Libre({
  subsets: ["hebrew", "latin"],
  variable: "--font-reading",
  display: "swap",
});

export const metadata: Metadata = { title: "מה בעצם כתוב על הלוח?" };

export default function OnTheBoardLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${karantina.variable} ${miriam.variable} contents`}>{children}</div>;
}
