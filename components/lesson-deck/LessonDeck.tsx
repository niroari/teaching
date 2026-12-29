"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import { ChevronLeft, ChevronRight, FileText, LayoutList, LogOut, Maximize2, NotebookText } from "lucide-react";
import ThemeToggle from "@/components/site/ThemeToggle";
import { useVisibility } from "@/lib/context/VisibilityContext";
import Overview from "./Overview";
import SlideView from "./SlideView";
import { LiveTimer } from "./Timer";
import type { ShownLesson } from "./types";
import { LOOKS } from "./looks";
import { useDeckKeys } from "./useDeckKeys";
import { useLessonState } from "./useLessonState";
import styles from "./deck.module.css";

/** Keeps the keyboard on the slide: a mouse click on a control must not steal Space from the lesson. */
const keepFocus = (e: React.MouseEvent) => {
  if (e.target instanceof Element && e.target.closest("button, a")) e.preventDefault();
};

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.();
}

function slideInAddress(lesson: ShownLesson) {
  const id = Number(new URLSearchParams(window.location.search).get("s"));
  return lesson.slides.some((s) => s.id === id) ? id : null;
}

export default function LessonDeck({ lesson }: { lesson: ShownLesson }) {
  const { state, actions } = useLessonState(lesson);
  const { bypass } = useVisibility();
  const teacher = bypass && !lesson.shared;
  const [overview, setOverview] = useState(false);
  const [awake, setAwake] = useState(false);
  const opened = useRef(false);

  // The address decides which slide opens, before anything is painted.
  useLayoutEffect(() => {
    if (opened.current) return;
    opened.current = true;
    actions.open(slideInAddress(lesson));
  }, [actions, lesson]);

  useEffect(() => {
    if (slideInAddress(lesson) === state.slide) return;
    window.history.replaceState(null, "", `?s=${state.slide}`);
  }, [lesson, state.slide]);

  // Controls and the pointer show only while the mouse moves.
  useEffect(() => {
    let timeout = 0;
    const wake = () => {
      setAwake(true);
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => setAwake(false), 2500);
    };
    window.addEventListener("mousemove", wake);
    return () => {
      window.removeEventListener("mousemove", wake);
      window.clearTimeout(timeout);
    };
  }, []);

  // Every font file is fetched now, so a later slide never waits for the network.
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const poster = getComputedStyle(document.querySelector(`.${styles.screen}`) ?? document.documentElement).getPropertyValue("--font-poster");
    const text = css.getPropertyValue("--font-plex");
    for (const weight of [400, 500, 600, 700]) void document.fonts.load(`${weight} 20px ${text}`, "aא–→");
    if (poster) void document.fonts.load(`700 20px ${poster}`, "aא–");
  }, []);

  const openTeacher = useCallback(() => {
    if (teacher) window.open(`${lesson.path}/teacher`, `teacher-${lesson.id}`, "popup,width=1180,height=860");
  }, [lesson, teacher]);

  const slide = lesson.slides.find((s) => s.id === state.slide) ?? lesson.slides[0];
  const extra = useMemo(
    () => ({ KeyF: toggleFullscreen, KeyO: () => setOverview(true), KeyN: openTeacher }),
    [openTeacher],
  );
  useDeckKeys(actions, slide.timer ? slide.id : null, extra, !overview);

  const live = useMemo(() => ({ timers: state.timers, actions }), [state.timers, actions]);
  const count = lesson.slides.length - 1;

  const advance = (e: React.MouseEvent) => {
    if (e.target instanceof Element && e.target.closest("button, a, [data-advance='no']")) return;
    actions.next();
  };

  return (
    <MotionConfig reducedMotion="user">
      <LiveTimer.Provider value={live}>
        <div
          dir="ltr"
          data-reversed={slide.dark || undefined}
          className={`${styles.screen} ${slide.dark ? styles.dark : ""} ${LOOKS[lesson.look ?? "none"]} ${awake || overview ? styles.awake : ""}`}
          onMouseDown={keepFocus}
        >
          <main className={styles.fit} onClick={advance}>
            <SlideView lesson={lesson} slide={slide} step={state.step} />
          </main>

          <nav className={styles.controls} aria-label="Presentation controls">
            {lesson.shared ? (
              <Link href={`${lesson.path}/worksheet`} target="_blank" title="דף עבודה" aria-label="Worksheet">
                <FileText strokeWidth={1.75} aria-hidden />
              </Link>
            ) : (
              <Link href={lesson.exit} title="יציאה" aria-label="Exit">
                <LogOut strokeWidth={1.75} aria-hidden />
              </Link>
            )}
            <ThemeToggle className={styles.theme} />
            {teacher && (
              <button type="button" onClick={openTeacher} title="חלון מורה (N)" aria-label="Teacher window">
                <NotebookText strokeWidth={1.75} aria-hidden />
              </button>
            )}
            <button type="button" onClick={() => setOverview(true)} title="כל השקפים (O)" aria-label="Slide overview">
              <LayoutList strokeWidth={1.75} aria-hidden />
            </button>
            <button type="button" onClick={toggleFullscreen} title="מסך מלא (F)" aria-label="Full screen">
              <Maximize2 strokeWidth={1.75} aria-hidden />
            </button>
            <button type="button" onClick={actions.back} aria-label="Back">
              <ChevronLeft strokeWidth={1.75} aria-hidden />
            </button>
            <p>{slide.id === lesson.backup ? "B" : `${slide.id} / ${count}`}</p>
            <button type="button" onClick={actions.next} aria-label="Next">
              <ChevronRight strokeWidth={1.75} aria-hidden />
            </button>
          </nav>

          {overview && (
            <Overview
              lesson={lesson}
              current={slide.id}
              onPick={(id) => {
                if (id !== slide.id) actions.goTo(id);
                setOverview(false);
              }}
              onClose={() => setOverview(false)}
            />
          )}
        </div>
      </LiveTimer.Provider>
    </MotionConfig>
  );
}
