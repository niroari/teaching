"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { EmptyState } from "@/components/site/ui";
import { useVisibility } from "@/lib/context/VisibilityContext";
import PaperBar from "../PaperBar";
import styles from "../paper.module.css";
import { AFTER, BEFORE, OBJECTIONS, SORTING_NOTES, STAGES } from "./guide";

export default function TeacherPage() {
  const { bypass } = useVisibility();

  if (!bypass) {
    return (
      <div dir="rtl" className={styles.desk}>
        <PaperBar />
        <EmptyState icon={<Lock className="h-5 w-5" strokeWidth={1.75} />} title="הדף הזה מיועד למורה" />
      </div>
    );
  }

  return (
    <div dir="rtl" className={styles.desk}>
      <PaperBar>
        <Link href="/enrichment/on-the-board/print">דפים לתלמידים</Link>
      </PaperBar>
      <article className={`${styles.sheet} ${styles.guide}`}>
        <h1>מה בעצם כתוב על הלוח?</h1>
        <p className={styles.lead}>
          40 דקות. המטרה: שהתלמידים ינסחו בעצמם את ההבדל בין ביקורת לבין גזענות והסתה, ויידעו מה לעשות כשהם פוגשים אותן.
          הקו זהה לימין ולשמאל, והוא לא עומד להצבעה.
        </p>

        <h2>לפני</h2>
        <ul>
          {BEFORE.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <h2>השיעור</h2>
        {STAGES.map((stage) => (
          <section key={stage.title} className={styles.stage}>
            <p className={styles.minutes}>{stage.minutes}</p>
            <div>
              <h3>{stage.title}</h3>
              {stage.say && <p className={styles.say}>״{stage.say}״</p>}
              {stage.notes.map((n) => (
                <p key={n}>{n}</p>
              ))}
            </div>
          </section>
        ))}

        <h2>כיוונים למיון</h2>
        <dl className={styles.pairs}>
          {SORTING_NOTES.map(([sentence, note]) => (
            <div key={sentence}>
              <dt>{sentence}</dt>
              <dd>{note}</dd>
            </div>
          ))}
        </dl>

        <h2>אם אומרים לך</h2>
        <dl className={styles.pairs}>
          {OBJECTIONS.map(([claim, answer]) => (
            <div key={claim}>
              <dt>״{claim}״</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>

        <h2>אחרי</h2>
        <ul>
          {AFTER.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </article>
    </div>
  );
}
