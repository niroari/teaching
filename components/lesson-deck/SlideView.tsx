"use client";

import { LayoutGroup, motion, useReducedMotionConfig } from "framer-motion";
import Art from "./Art";
import { En, He } from "./Markup";
import Timer, { useCountdown } from "./Timer";
import type { Layout, ShownLesson, ShownSlide } from "./types";
import styles from "./deck.module.css";

interface Props {
  lesson: Pick<ShownLesson, "stages" | "backup">;
  slide: ShownSlide;
  step: number;
  /** For paper: slides that show one item at a time list all of them. */
  summary?: boolean;
}

/**
 * One slide, drawn on a 1920×1080 stage that scales to its container.
 * An answer that is not revealed yet is not in the page at all.
 */
export default function SlideView({ lesson, slide, step, summary = false }: Props) {
  const stage = lesson.stages.find((s) => s.id === slide.stage);
  return (
    <div className={styles.frame}>
      <section
        key={slide.id}
        dir="ltr"
        lang="en"
        className={`${styles.stage} ${styles[slide.layout.kind]} ${slide.dark ? styles.dark : ""}`}
        aria-label={slide.title}
      >
        <LayoutView slide={slide} layout={slide.layout} step={step} summary={summary} />
        {stage && (
          <p className={styles.marker}>
            {stage.name} <span>{slide.id === lesson.backup ? "backup" : `${stage.minutes[0]}–${stage.minutes[1]} min`}</span>
          </p>
        )}
      </section>
    </div>
  );
}

function LayoutView({ slide, layout, step, summary }: { slide: ShownSlide; layout: Layout; step: number; summary: boolean }) {
  const timer = slide.timer && step >= (slide.timer.fromStep ?? 0) && <Timer slideId={slide.id} seconds={slide.timer.seconds} />;

  switch (layout.kind) {
    case "moment":
      return (
        <>
          <Bar />
          <Line />
          <h1>
            <span className={styles.time}>{layout.time}</span> <span className={styles.rest}>{layout.rest}</span>
          </h1>
        </>
      );

    case "headline":
      return (
        <>
          <Bar />
          <Line />
          <div className={styles.art}>
            <Art name={layout.art} />
          </div>
          <h1>
            {layout.lines.map((l) => (
              <span key={l}>{l} </span>
            ))}
          </h1>
          <p className={styles.ask}>{layout.ask}</p>
          <div className={styles.todo}>
            <Instructions lines={layout.instructions} />
            <p className={styles.example}>{layout.example}</p>
            {layout.hebrew && <Hebrew text={layout.hebrew} />}
          </div>
          {timer}
        </>
      );

    case "reading":
      return (
        <>
          <h1>{layout.heading}</h1>
          <p className={styles.text}>
            <En text={layout.text} plain={step < 1} />
          </p>
          {layout.hebrew && <Hebrew text={layout.hebrew} />}
          {layout.art.map((name, i) => (
            <div key={name} className={i === 0 ? styles.artTop : styles.artBottom}>
              <Art name={name} />
            </div>
          ))}
          {timer}
        </>
      );

    case "questions":
      return (
        <>
          <h1>{layout.heading}</h1>
          <ol>
            {layout.items.map((item, i) => (
              <li key={item.q}>
                <p>{item.q}</p>
                {step > i && (
                  <p className={styles.reveal}>
                    <En text={item.a} />
                  </p>
                )}
              </li>
            ))}
          </ol>
          {timer}
        </>
      );

    case "timeline":
      return (
        <>
          <h1>
            {layout.question.map((l) => (
              <span key={l}>
                <En text={l} />{" "}
              </span>
            ))}
          </h1>
          {step >= 1 && <MovingBar before={layout.before} after={layout.after} />}
          <Line />
          <p className={styles.time}>{layout.time}</p>
          {step >= 2 && (
            <div className={styles.answer}>
              <p>
                <En text={layout.sentence} />
              </p>
              {layout.hebrew.map((l) => (
                <Hebrew key={l} text={l} />
              ))}
            </div>
          )}
        </>
      );

    case "forms":
      return (
        <>
          <h1 className="sr-only">{slide.title}</h1>
          {layout.rows.map((row) => (
            <div key={row.who} className={styles.row}>
              <p className={styles.who}>{row.who}</p>
              <p className={styles.positive}>
                <En text={`${row.be} ${row.verb}`} />
              </p>
              {step >= 1 && (
                <p className={styles.negative}>
                  <En text={`${row.not} ${row.verb}`} />
                </p>
              )}
            </div>
          ))}
          {step >= 1 && <Hebrew text={layout.hebrew} />}
          {step >= 2 && (
            <div className={styles.todo}>
              <p>{layout.pairTask.instruction}</p>
              <p className={styles.example}>
                <Arrowed text={layout.pairTask.example} />
              </p>
            </div>
          )}
          {timer}
        </>
      );

    case "inversion": {
      const asked = step >= 1;
      const words = asked
        ? [["be", capital(layout.be)], ["subject", layout.subject.toLowerCase()], ["rest", `${layout.rest}?`]]
        : [["subject", layout.subject], ["be", layout.be], ["rest", `${layout.rest}.`]];
      return (
        <>
          <h1 className={styles.moving}>
            <LayoutGroup id={`inversion-${slide.id}`}>
              {words.map(([key, word]) => (
                <motion.span key={key} layout="position" transition={{ duration: 0.9, ease: "easeInOut" }}>
                  <span className={key === "be" && asked ? styles.hop : undefined}>
                    <En text={key === "be" ? `{${word}}` : word} />
                  </span>
                </motion.span>
              ))}
            </LayoutGroup>
          </h1>
          {asked && <Hebrew text={layout.hebrew} />}
          {step >= 2 && (
            <p className={styles.short}>
              {layout.answers.map((a) => (
                <span key={a}>
                  <En text={a} />
                </span>
              ))}
            </p>
          )}
          {step >= 3 && (
            <div className={styles.wh}>
              <p>
                <En text={layout.whQuestion} />
              </p>
              <Hebrew text={layout.whHebrew} />
            </div>
          )}
        </>
      );
    }

    case "spelling":
      return (
        <>
          <h1>{layout.heading}</h1>
          <ul>
            {layout.items.map((item, i) => (
              <li key={item.base}>
                <span>{item.base}</span>
                <Arrow />
                {step > i && (
                  <>
                    <span>
                      <En text={item.form} />
                    </span>
                    <Hebrew text={item.hebrew} />
                  </>
                )}
              </li>
            ))}
          </ul>
        </>
      );

    case "agenda":
      return (
        <>
          <Line />
          <h1>{layout.heading}</h1>
          <ol>
            {layout.items.map((item) => (
              <li key={item.what}>
                <p>
                  <En text={item.what} />
                </p>
                <p className={styles.how}>{item.how}</p>
              </li>
            ))}
          </ol>
        </>
      );

    case "drill": {
      if (summary) {
        return (
          <>
            <p className={styles.drillTask}>{layout.instruction}</p>
            <ul className={styles.drillList}>
              {layout.items.map((item) => (
                <li key={item.prompt}>
                  {item.prompt} <En text={item.answer} />
                </li>
              ))}
            </ul>
          </>
        );
      }
      const index = Math.min(layout.items.length - 1, Math.floor(step / 2));
      const item = layout.items[index];
      return (
        <>
          <h1>{item.prompt}</h1>
          {step % 2 === 1 && (
            <p className={styles.drillAnswer}>
              <En text={item.answer} />
            </p>
          )}
          <p className={styles.drillTask}>{layout.instruction}</p>
          <p className={styles.count}>
            {index + 1} / {layout.items.length}
          </p>
          {layout.fingers && (
            <div className={styles.fingers}>
              <p>
                <i />
                <En text="{was}" />
              </p>
              <p>
                <i />
                <i />
                <En text="{were}" />
              </p>
            </div>
          )}
        </>
      );
    }

    case "exercise":
      return (
        <>
          <Frame text={layout.frame} />
          <Line />
          <div className={styles.side}>
            <h1>{layout.heading}</h1>
            <Instructions lines={layout.instructions} />
            {layout.example && (
              <p className={styles.example}>
                <Arrowed text={layout.example} />
              </p>
            )}
          </div>
          <ol className={styles.items}>
            {layout.items.map((item) => (
              <li key={item.text}>
                <p>
                  <En text={item.text} plain />
                </p>
                {item.task && <p className={styles.task}>{item.task}</p>}
              </li>
            ))}
          </ol>
          {timer}
        </>
      );

    case "gaps":
      return (
        <>
          <Frame text={layout.frame} />
          <Line />
          <div className={styles.side}>
            <h1>
              <En text={layout.heading} />
            </h1>
          </div>
          <ol className={styles.items}>
            {layout.items.map((item, i) => (
              <li key={item.before}>
                <p>
                  {item.before} <span className={styles.gap}>{step > i ? <En text={item.answer} /> : <En text="___" />}</span>{" "}
                  <En text={item.after} />
                </p>
              </li>
            ))}
          </ol>
        </>
      );

    case "answers":
      return (
        <>
          <h1>{layout.heading}</h1>
          <ol data-short={layout.items.length < 5 || undefined}>
            {layout.items.map((item, i) => (
              <li key={item.text}>
                {step > i && (
                  <>
                    <p>
                      <En text={item.text} />
                    </p>
                    {item.why && (
                      <p className={styles.why}>
                        <En text={item.why} />
                      </p>
                    )}
                  </>
                )}
              </li>
            ))}
          </ol>
        </>
      );

    case "roles":
      return (
        <>
          <Line />
          <h1>{layout.heading}</h1>
          {layout.roles.map((role) => (
            <div key={role.name} className={styles.role}>
              <h2>
                {role.name} <Hebrew text={role.hebrew} />
              </h2>
              {role.lines.map((l) => (
                <p key={l}>
                  <En text={l} plain />
                </p>
              ))}
            </div>
          ))}
          <p className={styles.rule}>{layout.rule}</p>
          {timer}
        </>
      );

    case "report":
      return (
        <>
          <Bar />
          <Line />
          <h1>
            <En text={layout.sentence} />
          </h1>
          <Instructions lines={layout.instructions} />
          {timer}
        </>
      );

    case "workplan":
      return <Workplan slide={slide} layout={layout} />;

    case "key":
      return (
        <>
          <h1>{layout.heading}</h1>
          <p className={styles.check}>{layout.instruction}</p>
          <ol style={{ gridTemplateRows: `repeat(${Math.ceil(layout.items.length / 2)}, 1fr)` }}>
            {layout.items.map((item, i) => (
              <li key={i}>{step >= 1 && <En text={item} />}</li>
            ))}
          </ol>
        </>
      );

    case "finale":
      return (
        <>
          <Bar />
          <Line />
          <div className={styles.art}>
            <Art name={layout.art} />
          </div>
          <h1>
            {layout.lines.map((l) => (
              <span key={l}>{l} </span>
            ))}
          </h1>
        </>
      );
  }
}

/** The bar is the work time; the thin line moves along it with the timer. */
function Workplan({ slide, layout }: { slide: ShownSlide; layout: Extract<Layout, { kind: "workplan" }> }) {
  const total = layout.tasks.reduce((sum, t) => sum + t.minutes, 0);
  const seconds = slide.timer?.seconds ?? total * 60;
  const { left } = useCountdown(slide.id, seconds);
  const done = Math.min(1, Math.max(0, 1 - left / (total * 60_000)));
  const columns = layout.tasks.map((t) => `${t.minutes}fr`).join(" ");
  return (
    <>
      <h1>{slide.title}</h1>
      <p className={styles.rule}>{layout.rule}</p>
      <Timer slideId={slide.id} seconds={seconds} />
      <div className={styles.plan} style={{ gridTemplateColumns: columns }}>
        {layout.tasks.map((t) => (
          <p key={t.name}>
            {t.name} <span>{t.minutes} min</span>
          </p>
        ))}
        <i style={{ left: `${done * 100}%` }} />
      </div>
      <div className={styles.tasks} style={{ gridTemplateColumns: columns }}>
        {layout.tasks.map((t) => (
          <p key={t.name}>{t.instruction}</p>
        ))}
      </div>
      <p className={styles.finished}>{layout.finished}</p>
    </>
  );
}

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** An action in progress. */
function Bar() {
  return (
    <div className={styles.bar} aria-hidden>
      <i className={styles.cut} />
    </div>
  );
}

/** The same bar, passing through eight o'clock from left to right. */
function MovingBar({ before, after }: { before: string; after: string }) {
  const still = useReducedMotionConfig();
  return (
    <motion.div
      className={styles.bar}
      // The bar is three screens wide: its first third is outside, on the left.
      initial={still ? false : { clipPath: "inset(0 66.6% 0 0)" }}
      animate={{ clipPath: "inset(0 0% 0 0)" }}
      transition={{ duration: 5, ease: "linear" }}
    >
      <i className={styles.cut} aria-hidden />
      <p className={styles.before}>
        <Arrow /> {before}
      </p>
      <p className={styles.after}>
        {after} <Arrow />
      </p>
    </motion.div>
  );
}

/** Eight o'clock. */
function Line() {
  return <div className={styles.line} aria-hidden />;
}

function Frame({ text }: { text?: string }) {
  return text ? (
    <div className={styles.bar}>
      <i className={styles.cut} />
      <p>{text}</p>
    </div>
  ) : null;
}

function Hebrew({ text }: { text: string }) {
  return (
    <span dir="rtl" lang="he" className={styles.hebrew}>
      <He text={text} />
    </span>
  );
}

function Instructions({ lines }: { lines: string[] }) {
  return (
    <div className={styles.instructions}>
      {lines.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  );
}

function Arrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 60 40" role="img" aria-label="becomes">
      <path d="M0 20H56M40 4l16 16-16 16" fill="none" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}

function Arrowed({ text }: { text: string }) {
  const [from, to] = text.split("→");
  return (
    <>
      <En text={from.trim()} />{" "}
      {to && (
        <span className={styles.becomes}>
          <Arrow /> <En text={to.trim()} />
        </span>
      )}
    </>
  );
}
