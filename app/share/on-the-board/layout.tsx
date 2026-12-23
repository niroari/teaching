import type { Metadata } from "next";
import OnTheBoardLayout from "@/app/enrichment/on-the-board/layout";

const title = "מה בעצם כתוב על הלוח?";
const description = "שיעור כיתה על ההבדל בין ביקורת לבין גזענות והסתה: מצגת, דפים להדפסה ודף למורה.";

/** Open copy of the lesson for other teachers: anyone with the link, no account. Kept out of search engines. */
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, images: ["/images/enrichment-on-the-board.jpg"] },
};

export default function SharedLayout({ children }: { children: React.ReactNode }) {
  return <OnTheBoardLayout>{children}</OnTheBoardLayout>;
}
