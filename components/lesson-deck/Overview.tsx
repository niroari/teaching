"use client";

import { useEffect, useRef } from "react";
import type { ShownLesson } from "./types";
import styles from "./deck.module.css";

/** Numbers and names only. It opens on the projected screen, so it never shows what a slide says. */
export default function Overview({
  lesson,
  current,
  onPick,
  onClose,
}: {
  lesson: ShownLesson;
  current: number;
  onPick: (id: number) => void;
  onClose: () => void;
}) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    list.current?.querySelector<HTMLButtonElement>("[aria-current]")?.focus();
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" || e.code === "KeyO") {
      e.preventDefault();
      onClose();
      return;
    }
    const by = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const buttons = [...(list.current?.querySelectorAll("button") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(at + by + buttons.length) % buttons.length]?.focus();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Slide overview" className={styles.overview} onKeyDown={onKeyDown}>
      <ol ref={list}>
        {lesson.slides.map((s) => (
          <li key={s.id}>
            <button type="button" aria-current={s.id === current ? "true" : undefined} onClick={() => onPick(s.id)}>
              <b>{s.id}</b>
              {s.title}
              {s.id !== lesson.backup && (
                <small>
                  {s.minutes[0]}–{s.minutes[1]}
                </small>
              )}
            </button>
          </li>
        ))}
      </ol>
      <p>Arrows + Enter: open a slide. Esc: close.</p>
    </div>
  );
}
