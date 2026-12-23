"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { EmptyState } from "@/components/site/ui";
import { useVisibility } from "@/lib/context/VisibilityContext";
import PaperBar from "../PaperBar";
import { useLessonBase } from "../useLessonBase";
import styles from "../paper.module.css";
import { AFTER, BEFORE, OBJECTIONS, OPENING_WORDS, SORTING_NOTES, STAGES } from "./guide";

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
