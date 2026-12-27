"use client";

import React from "react";
import { FileText } from "lucide-react";
import PageShell from "@/components/site/PageShell";
import PageHeader from "@/components/site/PageHeader";
import { Badge, LinkCard, btn } from "@/components/site/ui";
import { useVisibility } from "@/lib/context/VisibilityContext";

interface Topic {
  slug: string;
  image: string;
  alt: string;
  title: string;
  desc: string;
  icon?: string;
  link: string;
  badge: string;
  /** A printable PDF that goes with the lesson, shown as a button on the card. */
  worksheet?: string;
}

const ENRICHMENT_TOPICS: Topic[] = [
  {
    slug: "on-the-board",
    image: "/images/enrichment-on-the-board.jpg",
    alt: "לוח לבן שכתוב עליו: מה בעצם כתוב כאן?",
    title: "מה בעצם כתוב על הלוח?",
    desc: "שיעור כיתה על ההבדל בין ביקורת לבין גזענות והסתה, ועל מה שאפשר לעשות כשנתקלים בהן.",
    link: "/enrichment/on-the-board",
    badge: "שיעור ומצגת"
  },
  {
    slug: "israeli-politics",
    image: "/images/enrichment-israeli-politics.jpg",
    alt: "משכן הכנסת",
    title: "עושים סדר בפוליטיקה הישראלית",
    desc: "שיעור דיאלוג ומצגת אינטראקטיבית: ציר הזמן, שדה הכוחות, אידיאולוגיה מול מחנה ודיון מאוזן ומכבד לקראת הבחירות.",
    icon: "🗳️",
    link: "/enrichment/israeli-politics",
    badge: "שיעור דיאלוג ומצגת"
  },
  {
    slug: "borders",
    image: "/images/enrichment-borders.jpg",
    alt: "חביות כחולות שמסמנות את הקו הכחול בגבול לבנון",
    title: "גבולות ישראל, 1947 עד היום",
    desc: "אטלס אינטראקטיבי: איך השתנו הקווים על המפה מתוכנית החלוקה ועד היום, השוואה בין תקופות ואתגר לכיתה.",
    link: "/enrichment/borders",
    badge: "אטלס אינטראקטיבי",
    worksheet: "/borders/worksheet.pdf"
  },
  {
    slug: "israel-game",
    image: "/images/enrichment-israel-game.jpg",
    alt: "ישראל, סיני והנילוס מתחנת החלל",
    title: "חידון מפת ישראל",
    desc: "פעילות כיתתית אינטראקטיבית. מקמו מקומות, ערים, ואתרי מורשת רנדומליים על מפת כיתה פיזית.",
    icon: "📍",
    link: "/enrichment/israel-game",
    badge: "משחק כיתתי"
  },
  {
    slug: "evolution",
    image: "/images/enrichment-evolution.jpg",
    alt: "מאובן ארכאופטריקס, ברלין",
    title: "אבולוציה",
    desc: "כיצד החיים על כדור הארץ השתנו לאורך מיליארדי שנים — מגוון לומדות אינטראקטיביות.",
    icon: "🧬",
    link: "/enrichment/evolution",
    badge: "4 מודולים"
  },
  {
    slug: "human-history",
    image: "/images/enrichment-human-history.jpg",
    alt: "ציורי מערת לאסקו (העתק)",
    title: "קיצור תולדות האנושות",
    desc: "שישה שיעורים אינטראקטיביים המבוססים על ספרו של יובל נוח הררי - היסטוריה של המין האנושי.",
    icon: "🌍",
    link: "/enrichment/human-history",
    badge: "6 שיעורים"
  },
  {
    slug: "google-earth",
    image: "/images/enrichment-google-earth.jpg",
    alt: "העתק סן אנדראס מהאוויר",
    title: "סיורי Google Earth",
    desc: "סיורים אינטראקטיביים בתלת-ממד. הכירו את לוחות הטקטוניקה של כדור הארץ ועוד.",
    icon: "🗺️",
    link: "/enrichment/google-earth",
    badge: "קובצי KML"
  },
  {
    slug: "snakes",
    image: "/images/enrichment-snakes.jpg",
    alt: "צפע ארצישראלי",
    title: "נחשים בישראל",
    desc: "מצגת אינטראקטיבית ולמידה על סוגי הנחשים השונים בארץ, התגוננות ועזרה ראשונה.",
    icon: "🐍",
    link: "/snakes",
    badge: "לומדה"
  }
];

export default function EnrichmentHubPage() {
  const { canSee } = useVisibility();
  return (
    <PageShell subject="enrichment" crumbs={[{ label: "העשרה" }]}>
      <PageHeader
        eyebrow={<span>העשרה ומדע</span>}
        title="העשרה מדעית וחברתית"
        description="נושאים מרתקים, לומדות ושיעורי דיאלוג מחוץ לתוכנית הלימודים הרגילה"
      />

      {/* Topics Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {ENRICHMENT_TOPICS.filter((topic) => canSee(`enrichment.${topic.slug}`)).map((topic) => (
          <LinkCard
            key={topic.slug}
            href={topic.link}
            image={topic.image}
            imageAlt={topic.alt}
            title={topic.title}
            description={topic.desc}
            meta={<Badge>{topic.badge}</Badge>}
            cta="כניסה ללומדה"
            actions={topic.worksheet && (
              <a href={topic.worksheet} target="_blank" rel="noopener" className={`${btn.secondary} whitespace-nowrap only:col-span-2`}>
                <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                דף עבודה להדפסה (PDF)
              </a>
            )}
          />
        ))}
      </div>
    </PageShell>
  );
}
