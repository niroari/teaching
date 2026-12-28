import type { Metadata } from "next";
import PastProgressiveLayout from "@/app/english/past-progressive/layout";

const title = "Past Progressive";
const description = "שיעור באנגלית על Past Progressive: מצגת ודף עבודה להדפסה.";

/** Open copy of the lesson: anyone with the link, no account. Kept out of search engines. */
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, images: ["/images/past-progressive.jpg"] },
};

export default function SharedLayout({ children }: { children: React.ReactNode }) {
  return <PastProgressiveLayout>{children}</PastProgressiveLayout>;
}
