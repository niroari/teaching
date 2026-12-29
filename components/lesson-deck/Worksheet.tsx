import { Fragment } from "react";
import type { Lesson } from "./types";
import PaperBar from "./PaperBar";
import styles from "./paper.module.css";

const A4 = "@page { size: A4; margin: 0 }";

/** Two A4 pages, black and white. */
export default function Worksheet({ lesson }: { lesson: Pick<Lesson, "title" | "path" | "shared" | "worksheet"> }) {
  const { title, a, b, c, extension, support } = lesson.worksheet;
  return (
    <div className="min-h-screen bg-canvas print:min-h-0 print:bg-white">
      <style>{A4}</style>
      <PaperBar path={lesson.path} shared={lesson.shared} />
      <div dir="ltr" lang="en" className={styles.desk}>
        <section className={styles.sheet}>
          <header className={styles.head}>
            <h1>{title}</h1>
            <p>
              Name <i /> Class <i className={styles.short} />
            </p>
          </header>

          <Task name="A" minutes={a.minutes} instruction={a.instruction} />
          <p className={styles.example}>Example: <Blanks text={a.example} /></p>
          <ol className={styles.lines}>
            {a.items.map((item) => (
              <li key={item.text}>
                <Blanks text={item.text} wide /> <span className={styles.nowrap}>({item.verb})</span>
              </li>
            ))}
          </ol>

          <Task name="B" minutes={b.minutes} instruction={b.instruction} />
          <h3 className={styles.storyTitle}>{b.title}</h3>
          <p className={styles.story}>
            <Blanks text={b.text} numbered />
          </p>
        </section>

        <section className={styles.sheet}>
          <Task name="C" minutes={c.minutes} instruction={c.instructions[0]} />
          {c.instructions.slice(1).map((t) => (
            <p key={t} className={styles.more}>
              {t}
            </p>
          ))}
          <ol className={styles.writing}>
            {Array.from({ length: c.sentences }, (_, i) => (
              <li key={i} data-prompted={c.prompts ? "" : undefined}>
                {c.prompts?.[i]}
              </li>
            ))}
          </ol>
          <p className={styles.question}>
            {c.question ?? "My question"} <i />
          </p>

          <ul className={styles.checklist} data-long={c.checklist.some((t) => t.length > 40) || undefined}>
            {c.checklist.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <p className={styles.extension}>{extension}</p>
          <div className={styles.rules} aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} />
            ))}
          </div>

          <footer className={styles.support}>
            <p className={styles.fold}>{support.fold ?? "Fold here. Open it if you need help."}</p>
            <div>
              <table>
                <tbody>
                  {support.table.map(([who, be]) => (
                    <tr key={who}>
                      <th scope="row">{who}</th>
                      <td>{be}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div>
                {support.starters.map((s) => (
                  <p key={s}>{s}</p>
                ))}
                <p className={styles.supportNote}>{support.note}</p>
              </div>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}

function Task({ name, minutes, instruction }: { name: string; minutes: number; instruction: string }) {
  return (
    <h2 className={styles.task}>
      <b>{name}</b>
      <span>{instruction}</span>
      <small>{minutes} min</small>
    </h2>
  );
}

function Blanks({ text, numbered = false, wide = false }: { text: string; numbered?: boolean; wide?: boolean }) {
  return text.split("___").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <span className={styles.nowrap}>
          {numbered && <sup>{i}</sup>}
          <i className={`${styles.blank} ${wide ? styles.wide : ""}`} />
        </span>
      )}
      {/* The words in brackets stay on one line. */}
      {part.replace(/\([^)]*\)/g, (words) => words.replaceAll(" ", "\u00a0"))}
    </Fragment>
  ));
}
