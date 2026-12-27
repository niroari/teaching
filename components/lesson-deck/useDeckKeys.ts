"use client";

import { useEffect } from "react";
import type { LessonActions } from "./useLessonState";

/** Same keys in the presentation and in the teacher window. A clicker sends Page Up / Page Down. */
export function useDeckKeys(actions: LessonActions, timerSlide: number | null, extra: Record<string, () => void>, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      // Space on a focused button presses that button.
      const onControl = e.target instanceof Element && e.target.closest("button, a");
      if (e.key === " " && onControl) return;

      const run = () => {
        switch (e.key) {
          case "ArrowRight":
          case "ArrowDown":
          case "PageDown":
          case " ":
            return actions.next;
          case "ArrowLeft":
          case "ArrowUp":
          case "PageUp":
            return actions.back;
          case "Home":
            return () => actions.goTo(1);
        }
        // Letters by physical key, so they also work while the keyboard is in Hebrew.
        if (timerSlide !== null) {
          if (e.code === "KeyT") return () => actions.toggleTimer(timerSlide);
          if (e.code === "KeyR") return () => actions.resetTimer(timerSlide);
          if (e.key === "+" || e.key === "=" || e.code === "NumpadAdd") return () => actions.addMinute(timerSlide);
        }
        if (e.code === "KeyB") return actions.toggleBackup;
        return extra[e.code];
      };

      const action = run();
      if (!action) return;
      // Holding a key down must not race through the answers.
      e.preventDefault();
      if (!e.repeat) action();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actions, timerSlide, extra, enabled]);
}
