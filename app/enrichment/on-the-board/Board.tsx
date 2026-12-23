"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/site/ThemeToggle";
import { useVisibility } from "@/lib/context/VisibilityContext";
import { useHistorySteps } from "@/lib/hooks/useHistorySteps";
import { useStoredValue } from "@/lib/hooks/useStoredValue";
import Mark from "./Mark";
import { useLessonBase } from "./useLessonBase";
import { CATEGORIES, type Line, type Sentence } from "./sentences";
import { NOTE_QUESTIONS, SCREENS, SITUATIONS, STORY, STORY_QUESTIONS, TURN_STEPS, type Screen } from "./screens";
import styles from "./board.module.css";

const LAST_STEP = SCREENS.length - 1;
const OWN_SENTENCE_KEY = "teaching-site-on-the-board-sentence";

export default function Board() {
  const { params, go } = useHistorySteps();
  const { bypass: teacher } = useVisibility();
  const { shared, base } = useLessonBase();
  const step = Math.min(LAST_STEP, Math.max(0, Math.trunc(Number(params.get("step"))) || 0));
  // Everything the class has marked, kept while moving back and forth.
  const [marks, setMarks] = useState<ReadonlySet<string>>(new Set());

  const move = useCallback(
    (by: number) => {
      const next = Math.min(LAST_STEP, Math.max(0, step + by));
      go({ step: next === 0 ? null : String(next) });
    },
    [go, step],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLTextAreaElement) return;
      const onControl = e.target instanceof Element && e.target.closest("button, a");
      if (e.key === "ArrowLeft" || e.key === "PageDown" || (e.key === " " && !onControl)) {
        e.preventDefault();
        move(1);
      } else if (e.key === "ArrowRight" || e.key === "PageUp") {
        e.preventDefault();
        move(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  const toggleMark = (key: string) =>
    setMarks((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
  };

  const screen = SCREENS[step];

  return (
    <div dir="rtl" className={styles.board}>
      <nav className={styles.bar} aria-label="ניווט במצגת">
        {!shared && <Link href="/enrichment">חזרה להעשרה</Link>}
        {(teacher || shared) && step === 0 && (
          <>
            <Link href={`${base}/teacher`}>דף למורה</Link>
            <Link href={`${base}/print`}>דפים להדפסה</Link>
          </>
        )}
        <span className={styles.steps}>
          <button type="button" onClick={() => move(-1)} disabled={step === 0}>
            הקודם
          </button>
          <button type="button" onClick={() => move(1)} disabled={step === LAST_STEP}>
            הבא
          </button>
        </span>
        <button type="button" onClick={toggleFullscreen}>
          מסך מלא
        </button>
        <ThemeToggle className={styles.theme} />
      </nav>

      {screen.kind === "sort" ? (
        <SortScreen key={screen.sentence.id} sentence={screen.sentence} marks={marks} onToggle={toggleMark} />
      ) : (
        <PlainScreen screen={screen} />
      )}
    </div>
  );
}

function PlainScreen({ screen }: { screen: Exclude<Screen, { kind: "sort" }> }) {
  switch (screen.kind) {
    case "opening":
      return (
        <main className={styles.free}>
          <p className={styles.written}>
            אחמד טיבי מת
            {screen.asked && <Mark shape="underline" seed={3} />}
          </p>
          {screen.asked && (
            <h1 className={styles.question}>
              <span>מה בעצם</span>
              <span>כתוב כאן?</span>
            </h1>
          )}
        </main>
      );
    case "writing":
      return (
        <main className={styles.free}>
          <h1 className={styles.noteFirst}>{NOTE_QUESTIONS[0]}</h1>
          <p className={styles.noteSecond}>{NOTE_QUESTIONS[1]}</p>
          <p className={styles.noteRule}>על הפתק, בלי שם.</p>
        </main>
      );
    case "groups":
      return (
        <main className={styles.free}>
          <h1 className={styles.where}>
            <span>לאן</span>
            <span>זה שייך?</span>
          </h1>
          <ul className={styles.whereList}>
            {CATEGORIES.map((c) => (
              <li key={c.id}>{c.label}</li>
            ))}
          </ul>
          <p className={styles.whereRule}>
            שמונה משפטים לכל קבוצה. משפט יכול להתאים ליותר ממקום אחד, או לאף מקום. חפשו את המילה שהכריעה.
          </p>
        </main>
      );
    case "border":
      return (
        <main className={styles.border}>
          {screen.drawn ? (
            <>
              <h1 className={styles.above}>
                <span>מבקרים</span>
                <span>מה שאדם אומר ועושה.</span>
              </h1>
              <div className={styles.rule}>
                <Mark shape="rule" seed={2} />
              </div>
              <p className={styles.below}>
                <span>לא פוסלים אותו בגלל המוצא שלו,</span>
                <span>ולא מאחלים לו מוות.</span>
              </p>
            </>
          ) : (
            <h1 className={styles.whereBorder}>איפה עובר הקו?</h1>
          )}
        </main>
      );
    case "story":
      return (
        <main className={styles.story}>
          <div className={styles.page}>
            {STORY.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className={styles.fiction}>סיפור בדיוני</p>
          </div>
          <h1 className={styles.name}>סמיר</h1>
        </main>
      );
    case "questions":
      return (
        <main className={styles.questions}>
          <h1 className="sr-only">שאלות על הסיפור</h1>
          <Lines lines={STORY_QUESTIONS} />
        </main>
      );
    case "turn":
      return (
        <main className={styles.turn}>
          <h1>
            <span>עכשיו</span>
            <span>אתם.</span>
          </h1>
          <div>
            {TURN_STEPS.map((step) => (
              <p key={step}>{step}</p>
            ))}
          </div>
        </main>
      );
    case "situation": {
      const { lines, question } = SITUATIONS[screen.index];
      return (
        <main key={screen.index} className={styles.sort}>
          <h1 className={styles.sentence}>
            <Lines lines={lines} />
          </h1>
          <p className={styles.ask}>
            {question[0]}
            <span>
              {question[1]}
              <Mark shape="stroke" seed={screen.index + 5} />
            </span>
            {question[2]}
          </p>
        </main>
      );
    }
    case "ending":
      return <Ending wiped={screen.wiped} />;
  }
}

/** The first sentence is wiped off (a faint trace stays, as on any real board) and the class writes its own. */
function Ending({ wiped }: { wiped: boolean }) {
  const [own, setOwn] = useStoredValue(OWN_SENTENCE_KEY);
  return (
    <main className={styles.free}>
      <p className={styles.written} aria-hidden={wiped}>
        <span className={styles.trace}>אחמד טיבי מת</span>
        <span className={`${styles.ink} ${wiped ? styles.wiped : ""}`}>אחמד טיבי מת</span>
      </p>
      {wiped && (
        <>
          <textarea
            className={styles.own}
            value={own ?? ""}
            onChange={(e) => setOwn(e.target.value || null)}
            placeholder="מה כותבים במקום?"
            aria-label="המשפט של הכיתה"
            rows={2}
            maxLength={70}
            spellCheck={false}
          />
          <p className={styles.exit}>ועל הפתק, כל אחד לעצמו: משפט שאני לוקח איתי, או שאלה שנשארה לי.</p>
        </>
      )}
    </main>
  );
}

const lineStyle = (line: Line) => ({
  fontSize: `calc(${line.size} * var(--u))`,
  marginInlineStart: `calc(${line.indent ?? 0} * var(--u))`,
});

function Lines({ lines }: { lines: Line[] }) {
  return lines.map((line) => (
    <span key={line.text} className={styles.line} style={lineStyle(line)}>
      {line.text}
    </span>
  ));
}

function SortScreen({
  sentence,
  marks,
  onToggle,
}: {
  sentence: Sentence;
  marks: ReadonlySet<string>;
  onToggle: (key: string) => void;
}) {
  return (
    <main className={styles.sort}>
      <h1 className={styles.sentence}>
        {sentence.lines.map((line, l) => (
          <span
            key={l}
            className={styles.line}
            style={lineStyle(line)}
          >
            {line.text.split(" ").map((word, w) => {
              const key = `${sentence.id}/${l}.${w}`;
              return (
                <button key={w} type="button" className={styles.word} aria-pressed={marks.has(key)} onClick={() => onToggle(key)}>
                  {word}
                  {marks.has(key) && <Mark shape="underline" seed={l * 5 + w + 1} />}
                </button>
              );
            })}
          </span>
        ))}
      </h1>
      <div className={styles.categories} role="group" aria-label="לאיזו קטגוריה המשפט שייך? אפשר לבחור יותר מאחת">
        {CATEGORIES.map((category, i) => {
          const key = `${sentence.id}/${category.id}`;
          return (
            <button key={category.id} type="button" aria-pressed={marks.has(key)} onClick={() => onToggle(key)}>
              {category.label}
              {marks.has(key) && <Mark shape="circle" seed={sentence.id.length + i * 2} />}
            </button>
          );
        })}
      </div>
    </main>
  );
}
