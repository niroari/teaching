import { Fragment } from "react";
import styles from "./deck.module.css";

const TOKENS = /(\{[^}]+\}|\[ing\]|_{3}(?:ing)?)/g;

/** English with the grammar markup from types.ts. `plain` keeps the words and drops the colors. */
export function En({ text, plain = false }: { text: string; plain?: boolean }) {
  return text.split(TOKENS).map((part, i) => {
    if (part.startsWith("{")) {
      const word = part.slice(1, -1);
      return (
        <span key={i} className={plain ? undefined : styles.was}>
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
