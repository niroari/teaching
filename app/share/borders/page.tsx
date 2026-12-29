import type { Metadata } from "next";
import BordersAtlas from "@/components/BordersAtlas";

const title = "גבולות ישראל, 1947 עד היום";
const description = "אטלס אינטראקטיבי: איך השתנו הקווים על המפה מתוכנית החלוקה ועד היום, עם אתגר ודף עבודה להדפסה.";

/** Open copy of the lesson: anyone with the link, no account. Kept out of search engines. */
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, images: ["/images/enrichment-borders.jpg"] },
};

export default function SharedBordersPage() {
  return <BordersAtlas shared />;
}
