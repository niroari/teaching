import { ExternalLink, FileText } from "lucide-react";
import ActivityBar from "@/components/site/ActivityBar";

// The atlas itself is a self-contained static page in public/borders/ (its only home;
// see scripts/borders/README.md). This page just frames it full-height.
const ATLAS_SRC = "/borders/index.html";
const barLink =
  "inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-line px-2.5 text-sm font-medium text-fg-muted transition-colors hover:bg-subtle hover:text-fg";

/** `shared` is the open copy at /share/borders: no way back into the site, and the worksheet is linked here instead of on the card. */
export default function BordersAtlas({ shared = false }: { shared?: boolean }) {
  return (
    <div className="flex h-dvh flex-col bg-canvas text-fg">
      <ActivityBar
        {...(shared ? {} : { backHref: "/enrichment", backLabel: "חזרה להעשרה" })}
        title={shared ? "גבולות ישראל, 1947 עד היום" : "גבולות ישראל"}
        sticky={false}
      >
        {shared && (
          <a href="/borders/worksheet.pdf" target="_blank" rel="noopener" className={barLink} title="דף עבודה להדפסה (PDF)">
            <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            דף עבודה
          </a>
        )}
        <a
          href={ATLAS_SRC}
          target="_blank"
          rel="noopener"
          className={barLink}
          title="פתיחת האטלס בלשונית נפרדת"
        >
          <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          <span className="hidden sm:inline">פתיחה בלשונית נפרדת</span>
        </a>
      </ActivityBar>
      <iframe
        src={ATLAS_SRC}
        title="גבולות ישראל: אטלס אינטראקטיבי מ-1947 ועד היום"
        allow="fullscreen"
        allowFullScreen
        className="w-full flex-1 border-0"
      />
    </div>
  );
}
