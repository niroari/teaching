"use client";

import { Fragment } from "react";
import { Arrow, En, Hebrew } from "../Markup";
import Timer, { useCountdown } from "../Timer";
import type { ShownLesson, ShownSlide } from "../types";
import { Button, Rain, Thing } from "./Things";
import type { Doors, ElevatorView } from "./types";
import styles from "./elevator.module.css";

const MARKS = { curly: styles.ability, angle: styles.unsure };

function Text({ text, plain }: { text: string; plain?: boolean }) {
  return <En text={text} plain={plain} marks={MARKS} />;
}

interface Props {
  lesson: Pick<ShownLesson, "stages" | "backup">;
  slide: ShownSlide;
  view: ElevatorView;
  step: number;
  /** For paper: slides that show one item at a time list all of them. */
  summary: boolean;
}

/** One slide of the elevator lesson, on the same 1920×1080 stage as the other lessons. */
export default function ElevatorSlide({ lesson, slide, view, step, summary }: Props) {
  const floor = lesson.stages.findIndex((s) => s.id === slide.stage);
  const stage = lesson.stages[floor];
  return (
    <section
      dir="ltr"
      lang="en"
      data-reversed={slide.dark || undefined}
      className={`${styles.palette} ${styles.stage} ${styles[view.kind]}`}
      aria-label={slide.title}
    >
      <View slide={slide} view={view} step={step} summary={summary} />
      {stage && (
        <p className={styles.indicator}>
          <b>{floor + 1}</b>
          <span>
            {stage.name}
            <br />
            {slide.id === lesson.backup ? "backup" : `${stage.minutes[0]}–${stage.minutes[1]} min`}
          </span>
        </p>
      )}
    </section>
  );
}

function View({ slide, view, step, summary }: Omit<Props, "lesson">) {
  const timer = slide.timer && step >= (slide.timer.fromStep ?? 0) && (
    <Timer slideId={slide.id} seconds={slide.timer.seconds} className={styles.clock} />
  );

  switch (view.kind) {
    case "stuck":
      return (
        <>
          <Shaft />
          <i className={styles.landing} aria-hidden />
          <DoorPair doors="closed" />
          <Heading lines={view.lines} />
        </>
      );

    case "inside":
      return (
        <>
          <DoorPair doors="closed" />
          <Heading lines={view.lines} />
          <div className={styles.questions}>
            {view.questions.map((q) => (
              <p key={q}>{q}</p>
            ))}
          </div>
          <p className={styles.task}>{view.task}</p>
          <div className={styles.polite}>
            {view.answers.slice(0, step).map((a) => (
              <p key={a}>{a}</p>
            ))}
          </div>
          {step >= view.answers.length && (
            <div className={styles.note}>
              {view.hebrew.map((t) => (
                <Hebrew key={t} text={t} />
              ))}
            </div>
          )}
          {timer}
        </>
      );

    case "story":
      return (
        <>
          <Shaft />
          <DoorPair doors="closed" />
          <h1>{view.heading}</h1>
          <p className={styles.text}>{view.text}</p>
          <div className={styles.note}>
            {view.hebrew.map((t) => (
              <Hebrew key={t} text={t} />
            ))}
          </div>
          {timer}
        </>
      );

    case "ask":
      return (
        <>
          <Shaft />
          <h1>{view.heading}</h1>
          <ol>
            {view.items.map((item, i) => (
              <li key={item.q}>
                <p>{item.q}</p>
                {step > i && (
                  <p className={styles.reveal}>
                    <Text text={item.a} />
                  </p>
                )}
              </li>
            ))}
          </ol>
          {timer}
        </>
      );

    case "floors": {
      const at = step === 0 ? view.order[0] : view.order[step - 1];
      return (
        <>
          <Shaft />
          <DoorPair doors="closed" style={{ transform: `translateY(${(at - view.order[0]) * 100}%)` }} />
          <h1>{view.heading}</h1>
          <p className={styles.legend}>{view.legend}</p>
          {step >= view.order.length && <Hebrew text={view.hebrew} />}
          <ol>
            {view.floors.map((f, i) => (
              <li key={f.time}>
                <p>
                  <b>{f.time}</b> {f.when}
                </p>
                {view.order.indexOf(i) < step && (
                  <p className={styles.reveal}>
                    <Text text={f.words} />
                  </p>
                )}
              </li>
            ))}
          </ol>
        </>
      );
    }

    case "wrong":
      return (
        <>
          <Shaft />
          <DoorPair doors="closed" />
          <h1>{view.heading}</h1>
          <p className={styles.sentence}>
            {step >= 1 ? <s>{view.wrong}</s> : view.wrong}
          </p>
          {step >= 1 && (
            <>
              <Hebrew text={view.hebrew} />
              <p className={`${styles.sentence} ${styles.right}`}>
                <Text text={view.right} />
              </p>
            </>
          )}
          {step >= 2 && (
            <div className={styles.recognize}>
              {view.recognize.map((t) => (
                <p key={t}>
                  <Text text={t} />
                </p>
              ))}
              <Hebrew text={view.recognizeHebrew} />
            </div>
          )}
        </>
      );

    case "count": {
      const index = Math.min(view.items.length - 1, Math.floor(step / 2));
      const item = view.items[index];
      return (
        <>
          <Shaft />
          <h1>{view.heading}</h1>
          {summary ? (
            <ItemList items={view.items.map((i) => i.answer)} />
          ) : (
            <>
              <p className={styles.sentence}>
                <Text text={step % 2 === 1 ? item.answer : item.prompt} />
              </p>
              <Counter index={index} of={view.items.length} />
            </>
          )}
          <div className={styles.fingers}>
            {view.fingers.map((word, i) => (
              <p key={word}>
                {word}
                <span aria-hidden>
                  {Array.from({ length: i + 1 }, (_, n) => (
                    <i key={n} />
                  ))}
                </span>
              </p>
            ))}
          </div>
        </>
      );
    }

    case "meaning": {
      const shown = step >= 1 ? view.half : view.closed;
      return (
        <>
          <Shaft />
          <DoorPair doors={step >= 1 ? "half" : "closed"} behind={<Rain />} />
          <h1>{view.heading}</h1>
          <p className={styles.legend}>{shown.label}</p>
          <p className={styles.sentence}>
            <Text text={shown.sentence} />
          </p>
          {step >= 2 && (
            <div className={styles.same}>
              <p>{view.same}</p>
              <Hebrew text={view.hebrew} />
              <p>
                <Text text={view.also} />
              </p>
            </div>
          )}
        </>
      );
    }

    case "form":
      if (step === 3) {
        return (
          <div className={styles.partner}>
            <Shaft />
            <DoorPair doors="half" />
            <h1>{view.task.heading}</h1>
            <p className={styles.task}>{view.task.instruction}</p>
            <p className={styles.sentence}>
              <Text text={view.task.example} />
            </p>
            {timer}
          </div>
        );
      }
      if (step === 2) {
        return (
          <div className={styles.maybe}>
            <Shaft />
            <h1>{view.pair.heading}</h1>
            {view.pair.items.map((item) => (
              <div key={item.text} className={styles.half}>
                <p className={styles.sentence}>
                  <Text text={item.text} />
                </p>
                <Hebrew text={item.hebrew} />
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className={styles.everybody}>
          <Shaft />
          <h1>{view.heading}</h1>
          <p className={styles.people}>
            {view.people.map((p) => (
              <Fragment key={p}>
                <span>{p}</span>{" "}
              </Fragment>
            ))}
          </p>
          {view.rows.map((row) => (
            <div key={row.yes} className={styles.row}>
              <p>
                <Text text={row.yes} />
              </p>
              {step >= 1 && (
                <p className={styles.negative}>
                  <Text text={row.no} />
                </p>
              )}
            </div>
          ))}
          <Hebrew text={view.hebrew} />
        </div>
      );

    case "sure": {
      const index = Math.min(view.items.length - 1, Math.floor(step / 2));
      const item = view.items[index];
      const answered = step % 2 === 1;
      return (
        <>
          <Shaft />
          <h1>{view.heading}</h1>
          {summary ? (
            <ItemList items={view.items.map((i) => `${i.text} ${i.doors === "closed" ? "We know." : "Not sure."}`)} />
          ) : (
            <>
              {/* A new pair of doors for every sentence, so nothing slides while the class is thinking. */}
              {answered && <DoorPair key={index} doors={item.doors} />}
              <p className={styles.sentence}>
                <Text text={item.text} plain={!answered} />
              </p>
              <Counter index={index} of={view.items.length} />
            </>
          )}
          <div className={styles.choices}>
            {(["closed", "half"] as const).map((d) => (
              <p key={d} data-picked={(answered && !summary && item.doors === d) || undefined}>
                {view.choices[d]}
              </p>
            ))}
          </div>
        </>
      );
    }

    case "exercise":
    case "gaps":
      return (
        <>
          <div className={styles.side}>
            <h1>{view.heading}</h1>
            <div className={styles.instructions}>
              {view.instructions.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </div>
            {view.kind === "exercise" && view.example && (
              <p className={styles.example}>
                {view.example[0]}
                <br />
                <Arrow /> {view.example[1]}
              </p>
            )}
            {timer}
          </div>
          <ol className={styles.items}>
            {view.kind === "exercise"
              ? view.items.map((item) => (
                  <li key={item.text}>
                    <Text text={item.text} plain /> {item.task && <small data-line={item.task.startsWith("(") ? undefined : ""}>{item.task}</small>}
                  </li>
                ))
              : view.items.map((item, i) => (
                  <li key={item.prompt}>
                    <Text text={step > i ? item.answer : item.prompt} />
                  </li>
                ))}
          </ol>
        </>
      );

    case "answers":
      return (
        <>
          <Shaft />
          <h1>{view.heading}</h1>
          <ol data-short={!view.items.some((i) => i.why) || undefined}>
            {view.items.map((item, i) => (
              <li key={item.text}>
                {step > i && (
                  <>
                    <p>
                      <Text text={item.text} />
                    </p>
                    {item.why && <p className={styles.why}>{item.why}</p>}
                  </>
                )}
              </li>
            ))}
          </ol>
        </>
      );

    case "plan":
      return (
        <>
          <Shaft />
          <h1>{view.heading}</h1>
          <div className={styles.things}>
            {view.things.map((t) => (
              <figure key={t.name}>
                <Thing name={t.name} />
                <figcaption>{t.label}</figcaption>
              </figure>
            ))}
          </div>
          <div className={styles.instructions}>
            {view.task.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <div className={styles.help}>
            {step >= 1 && view.example.map((l) => <p key={l}>{l}</p>)}
            {step >= 2 && (
              <div>
                {view.help.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
            )}
          </div>
          {timer}
        </>
      );

    case "report":
      return (
        <>
          <Shaft />
          <h1>{view.heading}</h1>
          {view.items.map((item) => (
            <div key={item.doors} className={styles.half}>
              <DoorPair doors={item.doors} />
              <p className={styles.sentence}>
                <Text text={item.sentence} />
              </p>
              <p>{item.use}</p>
            </div>
          ))}
          <p className={styles.task}>{view.instruction}</p>
          {timer}
        </>
      );

    case "work":
      return <Work slide={slide} view={view} />;

    case "key":
      return (
        <>
          <Shaft />
          <Shaft second />
          <h1>{view.heading}</h1>
          <p className={styles.task}>{view.instruction}</p>
          <ol style={{ gridTemplateRows: `repeat(${Math.ceil(view.items.length / 2)}, 1fr)` }}>
            {view.items.map((item, i) => (
              <li key={i} data-second={i >= view.items.length / 2 ? "" : undefined}>
                {step >= 1 && <Text text={item} />}
              </li>
            ))}
          </ol>
        </>
      );

    case "nobody":
      return (
        <>
          <Shaft />
          <div className={styles.button}>
            <Button />
          </div>
          <Heading lines={view.lines} />
        </>
      );
  }
}

/** The shaft is the work time, from the ground up; the line rises along it with the timer. */
function Work({ slide, view }: { slide: ShownSlide; view: Extract<ElevatorView, { kind: "work" }> }) {
  const total = view.tasks.reduce((sum, t) => sum + t.minutes, 0);
  const seconds = slide.timer?.seconds ?? total * 60;
  const { left } = useCountdown(slide.id, seconds);
  const done = Math.min(1, Math.max(0, 1 - left / (total * 60_000)));
  return (
    <>
      <ol>
        {view.tasks.map((t, i) => (
          <li key={t.name} style={{ flexGrow: t.minutes }}>
            <b>{t.name}</b>
            <div>
              <p>{t.text}</p>
              <p>
                {t.minutes} min{i === 0 && ` · ${view.start}`}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <i className={styles.level} style={{ bottom: `${done * 100}%` }} aria-hidden />
      <h1>{view.heading}</h1>
      <Timer slideId={slide.id} seconds={seconds} className={styles.clock} />
      <p className={styles.rule}>{view.rule}</p>
      <p className={styles.finished}>{view.finished}</p>
    </>
  );
}

function Heading({ lines }: { lines: string[] }) {
  return (
    <h1>
      {lines.map((l) => (
        <span key={l}>{l} </span>
      ))}
    </h1>
  );
}

function Counter({ index, of }: { index: number; of: number }) {
  return (
    <p className={styles.counter}>
      {index + 1} / {of}
    </p>
  );
}

function ItemList({ items }: { items: string[] }) {
  return (
    <ol className={styles.list}>
      {items.map((t) => (
        <li key={t}>
          <Text text={t} />
        </li>
      ))}
    </ol>
  );
}

/** Runs through the lesson, off the top and the bottom of the screen. */
function Shaft({ second }: { second?: boolean }) {
  return <i className={`${styles.shaft} ${second ? styles.second : ""}`} aria-hidden />;
}

function DoorPair({ doors, behind, style }: { doors: Doors; behind?: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div className={styles.doors} data-doors={doors} style={style} aria-hidden>
      {doors === "half" && behind}
      <i />
      <i />
    </div>
  );
}
