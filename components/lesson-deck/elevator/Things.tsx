import type { ThingName } from "./types";
import styles from "./elevator.module.css";

/* Cut-paper pictures: straight scissor cuts in three flat papers (ink, shade, ground). */

function Phone() {
  return (
    <svg viewBox="0 0 260 420" aria-hidden>
      <polygon className={styles.ink} points="26,14 236,4 248,408 18,416" />
      <polygon className={styles.ground} points="46,52 218,44 226,350 42,356" />
      <polygon className={styles.shade} points="112,374 150,372 152,392 114,394" />
      {/* Almost empty battery */}
      <polygon className={styles.ink} points="76,158 188,154 190,232 78,236" />
      <polygon className={styles.ink} points="190,178 204,177 205,210 191,211" />
      <polygon className={styles.ground} points="88,169 178,166 180,221 90,224" />
      <polygon className={styles.ink} points="94,176 101,176 103,217 96,217" />
    </svg>
  );
}

function Umbrella() {
  return (
    <svg viewBox="0 0 460 420" aria-hidden>
      <polygon className={styles.ink} points="222,150 238,150 242,372 270,390 296,372 292,346 308,344 314,380 272,410 228,382" />
      <polygon className={styles.ink} points="224,4 236,4 238,34 222,34" />
      <polygon className={styles.shade} points="14,214 62,104 146,44 228,28 316,42 398,102 446,210 398,186 350,212 292,184 230,210 170,184 112,214 62,188" />
      <polygon className={styles.ink} points="228,28 292,184 230,210 170,184" />
      <polygon className={styles.ink} points="14,214 62,104 146,44 112,214 62,188" />
      <polygon className={styles.ink} points="446,210 398,102 316,42 350,212 398,186" />
    </svg>
  );
}

function Bottle() {
  return (
    <svg viewBox="0 0 200 420" aria-hidden>
      <polygon className={styles.ink} points="66,4 134,2 136,42 64,44" />
      <polygon className={styles.ink} points="70,54 130,52 134,104 176,150 182,408 18,414 22,152 66,106" />
      <polygon className={styles.shade} points="38,226 164,220 168,392 34,397" />
      <polygon className={styles.ground} points="38,170 58,150 60,212 38,214" />
    </svg>
  );
}

const THINGS: Record<ThingName, () => React.JSX.Element> = { phone: Phone, umbrella: Umbrella, bottle: Bottle };

export function Thing({ name }: { name: ThingName }) {
  const Picture = THINGS[name];
  return <Picture />;
}

/** What the half-open doors let us see: a slice of something that looks like rain. */
export function Rain() {
  const drops = [
    [90, 60], [250, 20], [400, 90], [520, 30], [180, 190], [330, 230], [470, 210], [60, 300],
    [240, 350], [400, 370], [540, 330], [140, 470], [310, 500], [480, 500], [70, 620], [230, 650], [390, 640], [530, 660],
  ];
  return (
    <svg viewBox="0 0 600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {drops.map(([x, y]) => (
        <polygon key={`${x}-${y}`} className={styles.ink} points={`${x},${y} ${x + 13},${y + 4} ${x - 18},${y + 92} ${x - 34},${y + 86}`} />
      ))}
    </svg>
  );
}

/** The call button. */
export function Button() {
  return (
    <svg viewBox="0 0 800 800" aria-hidden>
      <polygon className={styles.shade} points="404,10 566,46 700,142 782,290 792,436 736,598 620,722 470,786 318,784 170,716 62,590 12,440 26,274 108,136 244,42" />
      <polygon className={styles.ink} points="402,92 536,120 640,200 706,322 712,440 664,566 572,660 454,710 330,706 214,654 130,556 90,434 102,306 166,196 276,118" />
      <polygon className={styles.ground} points="398,236 562,452 470,450 472,570 330,572 332,452 238,454" />
    </svg>
  );
}
