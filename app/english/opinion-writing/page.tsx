"use client";

import React, { useRef } from "react";
import { Maximize2 } from "lucide-react";
import ActivityBar from "@/components/site/ActivityBar";
import { btn } from "@/components/site/ui";

// The deck lives in public/presentations/opinion-writing/index.html (exported from Claude Slides).
// Keys inside the deck: arrows / space to move, N for speaker notes.
const DECK_SRC = "/presentations/opinion-writing/index.html";

export default function OpinionWritingPage() {
  const frameRef = useRef<HTMLIFrameElement>(null);

  const goFullscreen = () => {
    frameRef.current?.requestFullscreen?.();
    frameRef.current?.contentWindow?.focus();
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-fg">
      <ActivityBar backHref="/english" backLabel="אנגלית" title="How to Write an Opinion">
        <button type="button" onClick={goFullscreen} className={btn.ghost}>
          <Maximize2 className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          <span className="hidden sm:inline">מסך מלא</span>
        </button>
      </ActivityBar>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6">
        <div className="relative w-full overflow-hidden rounded-lg border border-line bg-subtle aspect-video">
          <iframe
            ref={frameRef}
            src={DECK_SRC}
            title="How to Write an Opinion"
            allow="fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
            onLoad={() => frameRef.current?.contentWindow?.focus()}
          />
        </div>
        <p className="mt-3 text-sm text-fg-subtle">
          מעבר בין שקפים: לחיצה על השקף או מקשי החיצים. מקש N מציג את הערות המורה.
        </p>
      </main>
    </div>
  );
}
