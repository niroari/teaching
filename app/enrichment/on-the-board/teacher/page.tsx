"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { EmptyState } from "@/components/site/ui";
import { useVisibility } from "@/lib/context/VisibilityContext";
import PaperBar from "../PaperBar";
import { useLessonBase } from "../useLessonBase";
import styles from "../paper.module.css";
import { AFTER, BEFORE, FACTS, OBJECTIONS, OPENING_WORDS, SORTING_NOTES, SOURCES, STAGES, STEPS, STOP } from "./guide";

export default function TeacherPage() {
  const { bypass } = useVisibility();
  const { shared, base } = useLessonBase();

  if (!bypass && !shared) {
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
        <Link href={`${base}/print`}>דפים לתלמידים</Link>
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
        {STAGES.map((stage, i) => {
          const say = i === 0 ? OPENING_WORDS[shared ? "shared" : "own"] : stage.say;
          return (
          <section key={stage.title} className={styles.stage}>
            <p className={styles.minutes}>{stage.minutes}</p>
            <div>
              <h3>{stage.title}</h3>
              {say && <p className={styles.say}>״{say}״</p>}
              {stage.notes.map((n) => (
                <p key={n}>{n}</p>
              ))}
            </div>
          </section>
          );
        })}

        <h2>כיוונים למיון</h2>
        <Pairs pairs={SORTING_NOTES} />

        <h2>אחרי</h2>
        <ul>
          {AFTER.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </article>

      <article className={`${styles.sheet} ${styles.guide} ${styles.replies}`}>
        <h2>משפטים שמגיעים מהבית</h2>
        <p className={styles.lead}>
          ברוב המשפטים מעורבבות עובדה, עמדה פוליטית ומסקנה על אנשים. על העמדה לא מתווכחים. עוצרים רק במסקנה.
        </p>
        <Pairs pairs={STEPS} />

        {OBJECTIONS.map(({ topic, items }) => (
          <section key={topic}>
            <h3>{topic}</h3>
            {items.map((o) => (
              <div key={o.claim} className={styles.reply}>
                <p className={styles.claim}>״{o.claim}״</p>
                <div>
                  <p>{o.answer}</p>
                  <p className={styles.aside}>{o.note}</p>
                </div>
              </div>
            ))}
          </section>
        ))}

        <h3>מתי לא עונים</h3>
        <Pairs pairs={STOP} />
      </article>

      <article className={`${styles.sheet} ${styles.guide} ${styles.facts}`}>
        <h2>העובדות, אם ישאלו</h2>
        <ul>
          {FACTS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className={styles.sources}>
          לבדיקה:
          {SOURCES.map(([label, href]) => (
            <a key={href} href={href} target="_blank" rel="noreferrer">
              {label}
            </a>
          ))}
        </p>
      </article>
    </div>
  );
}

function Pairs({ pairs }: { pairs: [string, string][] }) {
  return (
    <dl className={styles.pairs}>
      {pairs.map(([term, text]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
