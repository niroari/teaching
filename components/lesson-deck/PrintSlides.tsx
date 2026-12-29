"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Segmented } from "@/components/site/ui";
import PaperBar from "./PaperBar";
import SlideView from "./SlideView";
import { clicksIn, paperSteps, type ShownLesson } from "./types";
import styles from "./deck.module.css";

type Mode = "project" | "paper";

/** All the slides as pages: to project from a PDF if the site is not available, or to keep on paper. */
export default function PrintSlides({ lesson }: { lesson: ShownLesson }) {
  const [mode, setMode] = useState<Mode>("project");
  const pages = lesson.slides.flatMap((slide) => {
    const steps = mode === "paper" ? paperSteps(slide.layout) : Array.from({ length: clicksIn(slide.layout) + 1 }, (_, step) => step);
    return steps.map((step) => ({ slide, step }));
  });

  return (
    <MotionConfig reducedMotion="always">
      <style>{"@page { size: 338.67mm 190.5mm; margin: 0 }"}</style>
      <div className="min-h-screen bg-canvas">
        <PaperBar path={lesson.path}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: "project", label: "להקרנה: עמוד לכל לחיצה" },
              { value: "paper", label: "לנייר: עמוד לכל שקף" },
            ]}
          />
        </PaperBar>
        <p dir="rtl" className="px-4 pb-4 text-sm text-fg-muted print:hidden">
          {pages.length} עמודים. {mode === "paper" ? "כל התשובות גלויות." : "כל תשובה מופיעה בעמוד שאחרי השאלה."} בחלון ההדפסה בוחרים ״שמירה כ־PDF״ ומסמנים ״גרפיקת רקע״.
        </p>
        <div className={styles.printed} data-paper>
          {pages.map(({ slide, step }) => (
            <div key={`${slide.id}-${step}`} className={styles.sheet}>
              <SlideView lesson={lesson} slide={slide} step={step} summary={mode === "paper"} />
            </div>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}
