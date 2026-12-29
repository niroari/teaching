import { Fragment } from "react";
import styles from "./deck.module.css";

const TOKENS = /(\{[^}]+\}|<[^>]+>|\[ing\]|_{3}(?:ing)?)/g;

const MARKS: { curly?: string; angle?: string } = { curly: styles.was };

/** English with the grammar markup from types.ts. `plain` keeps the words and drops the colors. */
export function En({ text, plain = false, marks = MARKS }: { text: string; plain?: boolean; marks?: typeof MARKS }) {
  return text.split(TOKENS).map((part, i) => {
    if (part.startsWith("{") || part.startsWith("<")) {
      const word = part.slice(1, -1);
      return (
        <span key={i} className={plain ? undefined : part.startsWith("{") ? marks.curly : marks.angle}>
          {word}
        </span>
      );
    }
    if (part === "[ing]") {
      return (
        <span key={i} className={plain ? undefined : styles.ing}>
          ing
        </span>
      );
    }
    if (part.startsWith("___")) {
      return (
        <span key={i} className={styles.nowrap}>
          <span className={styles.blank} role="img" aria-label="blank" />
          {part.slice(3)}
        </span>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Hebrew with `English` inside: each English part is isolated, so punctuation lands on the correct side. */
export function He({ text }: { text: string }) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith("`") ? (
      // Short pieces like "-ing" must not break at the hyphen.
      <bdi key={i} dir="ltr" lang="en" className={part.length < 16 ? styles.nowrap : undefined}>
        {part.slice(1, -1)}
      </bdi>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function Hebrew({ text }: { text: string }) {
  return (
    <span dir="rtl" lang="he" className={styles.hebrew}>
      <He text={text} />
    </span>
  );
}

export function Arrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 60 40" role="img" aria-label="becomes">
      <path d="M0 20H56M40 4l16 16-16 16" fill="none" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}
