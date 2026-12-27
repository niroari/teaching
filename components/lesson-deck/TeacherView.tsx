"use client";

import { useMemo } from "react";
import { MotionConfig } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import ThemeToggle from "@/components/site/ThemeToggle";
import { btn } from "@/components/site/ui";
import { He } from "./Markup";
import SlideView from "./SlideView";
import { useCountdown, LiveTimer } from "./Timer";
import { clicksIn, type Lesson, type Slide } from "./types";
import { useDeckKeys } from "./useDeckKeys";
import { clockText, elapsed, useLessonState, useNow, type LessonActions, type LessonState } from "./useLessonState";

const NO_EXTRA = {};

/** The teacher's own window. It follows the presentation and can drive it. */
export default function TeacherView({ lesson }: { lesson: Lesson }) {
  const { state, actions } = useLessonState(lesson);
  const slide = lesson.slides.find((s) => s.id === state.slide) ?? lesson.slides[0];
  const nextId = slide.id === lesson.backup ? state.from : slide.id + 1;
  const next = lesson.slides.find((s) => s.id === nextId && s.id !== lesson.backup);
  const clicks = clicksIn(slide.layout);
  useDeckKeys(actions, slide.timer ? slide.id : null, NO_EXTRA);
  const live = useMemo(() => ({ timers: state.timers, actions }), [state.timers, actions]);

  return (
    <MotionConfig reducedMotion="always">
      <LiveTimer.Provider value={live}>
        <div dir="rtl" className="min-h-screen bg-canvas text-fg">
          <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-canvas px-5 py-3">
            <LessonClock lesson={lesson} slide={slide} state={state} actions={actions} />
            <div className="ms-auto flex items-center gap-2">
              {/* The slides are in English, so "next" points right, like the arrow key. */}
              <div dir="ltr" className="flex gap-2">
                <button type="button" onClick={actions.back} className={btn.secondary} aria-label="הקודם">
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </button>
                <button type="button" onClick={actions.next} className={btn.primary} aria-label="הבא">
                  <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </button>
              </div>
              <ThemeToggle />
            </div>
          </header>

          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-6 md:grid-cols-[minmax(0,1fr)_minmax(280px,380px)]">
            <main>
              <p className="text-sm text-fg-muted">
                {slide.id === lesson.backup ? (
                  "שקף גיבוי"
                ) : (
                  <>
                    שקף {slide.id} · דקות {slide.minutes[0]} עד {slide.minutes[1]} ({slide.minutes[1] - slide.minutes[0]} דק׳)
                  </>
                )}
                {clicks > 0 && <> · נחשפו {state.step} מתוך {clicks} לחיצות</>}
              </p>
              <h1 dir="ltr" lang="en" className="mb-5 mt-1 w-fit text-2xl font-semibold">
                {slide.title}
              </h1>
              <SlideNotes slide={slide} />
            </main>

            <aside className="space-y-5">
              {slide.timer && <SlideTimer key={slide.id} slideId={slide.id} seconds={slide.timer.seconds} />}
              <Preview label="עכשיו על המסך">
                <SlideView lesson={lesson} slide={slide} step={state.step} />
              </Preview>
              {next && (
                <Preview label={slide.id === lesson.backup ? "חוזרים אל" : "השקף הבא"}>
                  <SlideView lesson={lesson} slide={next} step={0} />
                </Preview>
              )}
              <p className="text-sm leading-relaxed text-fg-muted">
                <He text="מקשים, גם כאן וגם במצגת: חיצים, רווח או שלט למעבר. `T` טיימר, `R` איפוס, `+` עוד דקה, `B` שקף גיבוי. רק במצגת: `F` מסך מלא, `O` כל השקפים." />
              </p>
            </aside>
          </div>
        </div>
      </LiveTimer.Provider>
    </MotionConfig>
  );
}

function SlideNotes({ slide }: { slide: Slide }) {
  const { notes } = slide;
  return (
    <div className="max-w-2xl space-y-5 text-[17px] leading-relaxed">
      <Section title="מה לומר">
        <ul dir="ltr" lang="en" className="space-y-1 text-left text-lg font-medium">
          {notes.say.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Section>
      <Section title="מה התלמידים עושים">
        <p>
          <He text={notes.students} />
        </p>
      </Section>
      <Section title="תשובות צפויות">
        {notes.expect.map((t) => (
          // dir="auto": an English answer reads left to right, a Hebrew remark right to left.
          <p key={t} dir="auto" className="w-fit">
            <He text={t} />
          </p>
        ))}
      </Section>
      <Section title="טעות אפשרית ותגובה">
        <p>
          <He text={notes.mistake} />
        </p>
      </Section>
      <Section title="אם הזמן קצר">
        <p>
          <He text={notes.cut} />
        </p>
      </Section>
      {notes.extra && (
        <Section title="שימו לב">
          {notes.extra.map((t) => (
            <p key={t} className="mb-1">
              <He text={t} />
            </p>
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-1 text-sm font-semibold text-fg-muted">{title}</h2>
      {children}
    </section>
  );
}

/** A picture of a slide: nothing in it can be clicked or focused. */
function Preview({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure>
      <figcaption className="mb-1.5 text-sm font-semibold text-fg-muted">{label}</figcaption>
      <LiveTimer.Provider value={null}>
        <div inert className="relative overflow-hidden border border-line-strong">
          {children}
        </div>
      </LiveTimer.Provider>
    </figure>
  );
}

function SlideTimer({ slideId, seconds }: { slideId: number; seconds: number }) {
  const { left, running, actions } = useCountdown(slideId, seconds);
  const over = left === 0;
  return (
    <div className="flex items-center gap-2">
      <p role="timer" dir="ltr" className={`me-auto text-3xl font-semibold tabular-nums ${over ? "text-danger" : ""}`}>
        {over ? "הזמן נגמר" : clockText(left)}
      </p>
      <button type="button" className={btn.secondary} disabled={over} onClick={() => actions?.toggleTimer(slideId)} aria-label={running && !over ? "עצירת הטיימר" : "הפעלת הטיימר"}>
        {running && !over ? <Pause className="h-4 w-4" strokeWidth={1.75} aria-hidden /> : <Play className="h-4 w-4" strokeWidth={1.75} aria-hidden />}
      </button>
      <button type="button" className={btn.secondary} onClick={() => actions?.resetTimer(slideId)} aria-label="איפוס הטיימר">
        <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
      <button type="button" className={btn.secondary} onClick={() => actions?.addMinute(slideId)} aria-label="עוד דקה">
        <span dir="ltr">+1</span>
      </button>
    </div>
  );
}

function LessonClock({ lesson, slide, state, actions }: { lesson: Lesson; slide: Slide; state: LessonState; actions: LessonActions }) {
  const running = state.clock.startedAt !== null;
  const now = useNow(running);
  const ms = elapsed(state.clock, now);
  const minutes = Math.floor(ms / 60_000);
  const [from, to] = slide.minutes;
  const started = running || ms > 0;
  const pace =
    slide.id === lesson.backup || !started
      ? null
      : minutes >= to
        ? { text: `מאחרים ב־${minutes - to + 1} דק׳`, tone: "text-danger" }
        : minutes < from
          ? { text: `מקדימים ב־${from - minutes} דק׳`, tone: "text-warning" }
          : { text: "לפי התוכנית", tone: "text-success" };

  const restart = () => {
    if (window.confirm("להתחיל שיעור חדש? המצגת תחזור לשקף 1, והשעון והטיימרים יתאפסו.")) actions.restart();
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm text-fg-muted">
        שעון השיעור{" "}
        <span dir="ltr" className="ms-1 inline-block text-2xl font-semibold tabular-nums text-fg">
          {Math.floor(ms / 60_000)}:{String(Math.floor(ms / 1000) % 60).padStart(2, "0")} / {lesson.length}
        </span>
      </p>
      <button type="button" className={running ? btn.secondary : btn.primary} onClick={actions.toggleClock}>
        {running ? "עצירה" : started ? "המשך" : "התחלת השיעור"}
      </button>
      <button type="button" className={btn.ghost} onClick={() => actions.shiftClock(60_000)} title="הוספת דקה לשעון השיעור">
        דקה קדימה
      </button>
      <button type="button" className={btn.ghost} onClick={() => actions.shiftClock(-60_000)} title="הורדת דקה משעון השיעור">
        דקה אחורה
      </button>
      <button type="button" className={btn.ghost} onClick={restart}>
        שיעור חדש
      </button>
      {pace && <p className={`text-sm font-semibold ${pace.tone}`}>{pace.text}</p>}
    </div>
  );
}
