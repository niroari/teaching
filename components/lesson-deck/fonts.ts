import { Karantina } from "next/font/google";

/** Poster headings. The text font (IBM Plex Sans Hebrew) already comes from the root layout. Both are served by the site. */
export const posterFont = Karantina({
  subsets: ["hebrew", "latin"],
  weight: ["700"],
  variable: "--font-poster",
  display: "swap",
});
