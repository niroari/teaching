import type { Lesson } from "./types";
import { En, He } from "./Markup";
import PaperBar from "./PaperBar";
import styles from "./paper.module.css";

export default function AnswerKey({ lesson }: { lesson: Pick<Lesson, "title" | "path" | "key"> }) {
  return (
    <div className="min-h-screen bg-canvas print:min-h-0 print:bg-white">
      <style>{"@page { size: A4; margin: 13mm 15mm }"}</style>
      <PaperBar path={lesson.path} />
      <div dir="ltr" lang="en" className={styles.desk}>
        <article className={`${styles.sheet} ${styles.answers}`}>
          <h1>{lesson.title}: answer key</h1>
          <p dir="rtl" lang="he" className={styles.hebrew}>
            <He text="בכל התשובות מתקבלות גם הצורה הקצרה וגם המלאה: `wasn't` = `was not`, `weren't` = `were not`." />
          </p>
          <div className={styles.columns}>
            {lesson.key.map((section) => (
              <section key={section.title}>
                <h2>{section.title}</h2>
                {section.note && (
                  <p dir="rtl" lang="he" className={styles.hebrew}>
                    <He text={section.note} />
                  </p>
                )}
                <ol>
                  {section.items.map((item) => (
                    <li key={item}>
                      <En text={item} plain />
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
