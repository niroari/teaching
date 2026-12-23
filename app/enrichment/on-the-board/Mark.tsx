"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./board.module.css";

const NIB = [-3, -2, -1, 0, 1, 2, 3];

type Shape = "underline" | "stroke" | "circle" | "rule";

const SHAPES: Record<Shape, (w: number, h: number, seed: number) => string> = { underline, stroke, circle, rule };

/** A red marker stroke fitted to its (positioned) parent. Different seeds give different hands. */
export default function Mark({ shape, seed = 0 }: { shape: Shape; seed?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const ro = new ResizeObserver(() => setBox({ w: parent.offsetWidth, h: parent.offsetHeight }));
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  const d = box && SHAPES[shape](box.w, box.h, seed);

  return (
    <svg ref={ref} className={styles.mark} aria-hidden>
      {/* The same thin line repeated along a slanted nib, so the stroke swells and thins as it turns. */}
      {d && NIB.map((n) => <path key={n} d={d} pathLength={1} style={{ "--nib": n } as React.CSSProperties} />)}
    </svg>
  );
}

/** Repeatable wobble in [-1, 1]. */
const wobble = (seed: number, i: number) => Math.sin(seed * 12.9 + i * 78.2);

/** Drawn right to left, then a quicker second pass back underneath. */
function underline(w: number, h: number, seed: number) {
  const y = h * 0.93;
  const d = h * 0.03 + w * 0.01;
  const n = (i: number) => wobble(seed, i) * d;
  return [
    `M ${w * 1.02} ${y + n(1)}`,
    `C ${w * 0.7} ${y - d + n(2)}, ${w * 0.35} ${y + d + n(3)}, ${-w * 0.02} ${y - d + n(4)}`,
    `C ${w * 0.1} ${y + d * 2}, ${w * 0.35} ${y + d * 2.6 + n(5)}, ${w * (0.62 + 0.12 * wobble(seed, 6))} ${y + d * 2.2}`,
  ].join(" ");
}

/** A single quick line, for small words where a second pass would blot. */
function stroke(w: number, h: number, seed: number) {
  const y = h * 1.02;
  const n = (i: number) => wobble(seed, i) * h * 0.03;
  return `M ${w * 1.04} ${y + n(1)} C ${w * 0.7} ${y - h * 0.03 + n(2)}, ${w * 0.3} ${y + h * 0.04 + n(3)}, ${-w * 0.05} ${y + n(4)}`;
}

/** One long stroke across the board, running off both edges. */
function rule(w: number, h: number, seed: number) {
  const y = (i: number) => h / 2 + wobble(seed, i) * h * 0.4;
  return `M ${w * 1.03} ${y(1)} C ${w * 0.75} ${y(2)}, ${w * 0.6} ${y(3)}, ${w * 0.45} ${y(4)} S ${w * 0.15} ${y(5)}, ${-w * 0.03} ${y(6)}`;
}

/** One and a bit turns that do not quite meet, like a circle drawn in a hurry. */
function circle(w: number, h: number, seed: number) {
  const steps = 18;
  const start = -0.95 + 0.25 * wobble(seed, 0);
  const tilt = -0.035 + 0.02 * wobble(seed, 1);
  // Flatter than an ellipse, so the ends stay round around a long word.
  const flat = (v: number) => Math.sign(v) * Math.abs(v) ** 0.78;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const a = start - t * Math.PI * 2.2;
    const grow = 0.92 + t * 0.2 + 0.02 * wobble(seed, i + 2);
    const x = flat(Math.cos(a)) * (w / 2 + h * 0.3) * (0.97 + t * 0.06);
    const y = flat(Math.sin(a)) * h * 0.62 * grow;
    return [w / 2 + x, h / 2 + y + x * tilt];
  });
  let d = `M ${points[0].join(" ")}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}
