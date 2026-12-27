"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useStoredValue } from "@/lib/hooks/useStoredValue";
import { clicksIn, type ShownLesson } from "./types";

/** Stopped: endsAt is null. Running: ends at endsAt, having had `left` ms when it was started. */
export interface Countdown {
  left: number;
  endsAt: number | null;
}

interface Clock {
  elapsed: number;
  startedAt: number | null;
}

export interface LessonState {
  slide: number;
  step: number;
  /** Where the backup slide was opened from. */
  from: number | null;
  timers: Record<string, Countdown>;
  clock: Clock;
}

const FRESH: LessonState = { slide: 1, step: 0, from: null, timers: {}, clock: { elapsed: 0, startedAt: null } };

function parse(raw: string | null): LessonState {
  if (!raw) return FRESH;
  try {
    return { ...FRESH, ...(JSON.parse(raw) as Partial<LessonState>) };
  } catch {
    return FRESH;
  }
}

type NavLesson = Pick<ShownLesson, "id" | "slides" | "backup">;

const clicksAt = (lesson: NavLesson, id: number) => {
  const slide = lesson.slides.find((s) => s.id === id);
  return slide ? clicksIn(slide.layout) : 0;
};

/** Entering a slide always starts with its answers hidden. */
const enter = (s: LessonState, slide: number): LessonState => ({ ...s, slide, step: 0, from: null });

export function nextOf(lesson: NavLesson, s: LessonState): LessonState {
  if (s.step < clicksAt(lesson, s.slide)) return { ...s, step: s.step + 1 };
  if (s.slide === lesson.backup) return enter(s, s.from ?? 1);
  const last = Math.max(...lesson.slides.filter((x) => x.id !== lesson.backup).map((x) => x.id));
  return s.slide < last ? enter(s, s.slide + 1) : s;
}

function backOf(lesson: NavLesson, s: LessonState): LessonState {
  if (s.step > 0) return { ...s, step: s.step - 1 };
  if (s.slide === lesson.backup) return enter(s, s.from ?? 1);
  return s.slide > 1 ? enter(s, s.slide - 1) : s;
}

function toggleBackupOf(lesson: NavLesson, s: LessonState): LessonState {
  if (s.slide === lesson.backup) return enter(s, s.from ?? 1);
  return { ...enter(s, lesson.backup), from: s.slide };
}

export const remaining = (c: Countdown, now: number) =>
  c.endsAt === null ? c.left : Math.max(0, Math.min(c.left, c.endsAt - now));

export const elapsed = (c: Clock, now: number) => c.elapsed + (c.startedAt === null ? 0 : Math.max(0, now - c.startedAt));

/**
 * Slide, revealed step, timers and lesson clock, kept in localStorage so the presentation
 * and the teacher window (same browser) always show the same moment. No server involved.
 */
export function useLessonState(lesson: NavLesson) {
  const [raw, setRaw] = useStoredValue(`lesson-deck:${lesson.id}`);
  const state = useMemo(() => parse(raw), [raw]);

  const update = useCallback(
    (fn: (s: LessonState) => LessonState) => setRaw((prev) => JSON.stringify(fn(parse(prev)))),
    [setRaw],
  );

  const actions = useMemo(() => {
    const full = (id: number) => (lesson.slides.find((s) => s.id === id)?.timer?.seconds ?? 0) * 1000;
    const timer = (id: number, fn: (c: Countdown, now: number) => Countdown) =>
      update((s) => {
        const c = s.timers[id] ?? { left: full(id), endsAt: null };
        return { ...s, timers: { ...s.timers, [id]: fn(c, Date.now()) } };
      });
    return {
      next: () => update((s) => nextOf(lesson, s)),
      back: () => update((s) => backOf(lesson, s)),
      goTo: (slide: number) => update((s) => (slide === lesson.backup ? { ...enter(s, slide), from: s.slide === slide ? s.from : s.slide } : enter(s, slide))),
      toggleBackup: () => update((s) => toggleBackupOf(lesson, s)),
      /** Opening the presentation: the address decides the slide. */
      open: (slide: number | null) => update((s) => ({ ...enter(s, slide ?? 1), from: s.from, timers: slide === null ? {} : s.timers })),
      toggleTimer: (id: number) =>
        timer(id, (c, now) => {
          const left = remaining(c, now);
          if (c.endsAt !== null) return { left, endsAt: null };
          return left > 0 ? { left, endsAt: now + left } : c;
        }),
      resetTimer: (id: number) => timer(id, () => ({ left: full(id), endsAt: null })),
      addMinute: (id: number) =>
        timer(id, (c, now) => {
          const left = remaining(c, now) + 60_000;
          // A finished timer that gets another minute waits for "start".
          const running = c.endsAt !== null && left > 60_000;
          return { left, endsAt: running ? now + left : null };
        }),
      toggleClock: () =>
        update((s) => {
          const now = Date.now();
          const clock = s.clock.startedAt === null ? { ...s.clock, startedAt: now } : { elapsed: elapsed(s.clock, now), startedAt: null };
          return { ...s, clock };
        }),
      shiftClock: (ms: number) => update((s) => ({ ...s, clock: { ...s.clock, elapsed: Math.max(-elapsed({ ...s.clock, elapsed: 0 }, Date.now()), s.clock.elapsed + ms) } })),
      /** A new class: first slide, all timers full, clock at zero. */
      restart: () => update(() => FRESH),
    };
  }, [lesson, update]);

  return { state, actions };
}

export type LessonActions = ReturnType<typeof useLessonState>["actions"];

/** The current time, refreshed while `running`. */
export function useNow(running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [running]);
  return now;
}

export function clockText(ms: number) {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
