"use client";

import { createContext, useContext } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { clockText, remaining, useNow, type Countdown, type LessonActions } from "./useLessonState";
import styles from "./deck.module.css";

/** Null on printed slides and in the teacher's previews: there the timer is only a number. */
export const LiveTimer = createContext<{ timers: Record<string, Countdown>; actions: LessonActions } | null>(null);

export function useCountdown(slideId: number, seconds: number) {
  const live = useContext(LiveTimer);
  const countdown = live?.timers[slideId] ?? { left: seconds * 1000, endsAt: null };
  const now = useNow(countdown.endsAt !== null);
  return { left: remaining(countdown, now), running: countdown.endsAt !== null, actions: live?.actions ?? null };
}

/** Never moves the lesson on. At zero it turns into a solid block that says "Time!". */
export default function Timer({ slideId, seconds, className = "" }: { slideId: number; seconds: number; className?: string }) {
  const { left, running, actions } = useCountdown(slideId, seconds);
  const over = left === 0;

  return (
    <div className={`${styles.timer} ${className}`} data-over={over || undefined} data-advance="no">
      <p role="timer" className={styles.digits}>
        {over ? "Time!" : clockText(left)}
      </p>
      {actions && (
        <div className={styles.timerButtons}>
          <button type="button" onClick={() => actions.toggleTimer(slideId)} disabled={over} aria-label={running && !over ? "Pause timer" : "Start timer"}>
            {running && !over ? <Pause strokeWidth={1.75} aria-hidden /> : <Play strokeWidth={1.75} aria-hidden />}
          </button>
          <button type="button" onClick={() => actions.resetTimer(slideId)} aria-label="Reset timer">
            <RotateCcw strokeWidth={1.75} aria-hidden />
          </button>
          <button type="button" onClick={() => actions.addMinute(slideId)} aria-label="Add one minute">
            +1
          </button>
        </div>
      )}
    </div>
  );
}
