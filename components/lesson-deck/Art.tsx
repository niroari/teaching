import type { ArtName } from "./types";
import styles from "./deck.module.css";

/* Cut-paper pictures: straight scissor cuts, three flat papers (ink, shade, ground), nothing else. */

function Cake() {
  return (
    <svg viewBox="0 0 900 760" aria-hidden>
      <g className={styles.ink}>
        <polygon points="60,300 552,288 556,372 520,374 508,430 470,428 458,372 372,376 360,452 322,450 312,378 226,382 214,424 178,424 168,384 62,388" />
        <polygon points="78,510 556,500 556,540 80,552" />
        <polygon points="150,150 178,148 182,298 152,300" />
        <polygon points="300,132 328,134 326,294 298,294" />
        <polygon points="444,152 472,150 474,292 446,292" />
        <polygon points="640,664 668,642 690,668" />
        <polygon points="724,668 738,650 760,666" />
        <polygon points="600,672 612,660 626,672" />
        <polygon points="800,664 812,654 826,665" />
      </g>
      <g className={styles.shade}>
        <polygon points="70,388 168,384 178,424 214,424 226,382 312,378 322,450 360,452 372,376 458,372 470,428 508,430 520,374 556,372 556,500 78,510" />
        <polygon points="80,552 556,540 556,681 84,689" />
        <polygon points="164,78 188,122 166,146 144,120" />
        <polygon points="316,60 338,106 314,130 292,104" />
        <polygon points="456,80 480,124 458,148 436,120" />
      </g>
      <polygon className={styles.ground} points="14,692 886,682 862,726 44,738" />
    </svg>
  );
}

function Radio() {
  return (
    <svg viewBox="0 0 640 520" aria-hidden>
      <g className={styles.ink}>
        <polygon points="470,20 484,26 372,172 356,166" />
        <polygon points="18,168 618,156 626,484 30,496" />
        <polygon points="70,494 130,492 126,516 76,516" />
        <polygon points="514,486 574,484 570,508 520,510" />
      </g>
      <g className={styles.shade}>
        <polygon points="60,214 190,196 292,242 306,346 238,440 120,448 50,370" />
        <polygon points="356,206 576,200 580,286 358,292" />
        <polygon points="372,350 420,330 456,366 440,412 390,416 362,386" />
        <polygon points="492,346 542,328 576,362 562,408 512,412 484,382" />
      </g>
      <g className={styles.ink}>
        <polygon points="142,280 202,270 230,316 206,366 148,370 116,326" />
        <polygon points="446,200 456,200 460,290 450,290" />
      </g>
    </svg>
  );
}

function RainWindow() {
  const drops = [
    [120, 90], [250, 60], [372, 110], [66, 220], [190, 196], [410, 230], [304, 250],
    [110, 372], [236, 352], [378, 390], [60, 478], [180, 500], [300, 470], [426, 510],
  ];
  return (
    <svg viewBox="0 0 520 660" aria-hidden>
      <polygon className={styles.ink} points="16,14 500,22 506,598 10,592" />
      <polygon className={styles.shade} points="48,48 468,54 472,564 44,560" />
      <g className={styles.ink}>
        {drops.map(([x, y]) => (
          <polygon key={`${x}-${y}`} points={`${x},${y} ${x + 9},${y + 3} ${x - 13},${y + 62} ${x - 24},${y + 58}`} />
        ))}
        <polygon points="246,46 272,46 274,566 248,566" />
        <polygon points="44,296 472,290 472,314 44,322" />
        <polygon points="0,594 520,590 514,634 6,640" />
      </g>
    </svg>
  );
}

function Dog() {
  return (
    <svg viewBox="0 0 1000 760" aria-hidden>
      <g className={styles.ink}>
        {/* tail, body, legs */}
        <polygon points="842,420 940,250 976,262 912,470 858,520" />
        <polygon points="330,360 560,330 800,372 892,470 904,690 800,694 776,600 560,606 470,696 330,696 300,520" />
        {/* neck and head */}
        <polygon points="300,250 452,214 520,376 340,520" />
        <polygon points="96,236 214,196 268,118 408,112 476,206 452,316 330,356 122,344 78,296" />
      </g>
      <g className={styles.shade}>
        {/* ear, collar, cream on the nose, plate */}
        <polygon points="372,120 460,132 520,300 468,346 410,262" />
        <polygon points="322,372 486,310 496,342 330,410" />
        <polygon points="66,216 112,196 150,214 158,254 122,276 78,268 54,244" />
        <polygon points="20,694 306,688 280,724 48,730" />
        <polygon points="110,690 128,668 152,688" />
        <polygon points="196,688 208,674 226,687" />
      </g>
      <polygon className={styles.ground} points="282,186 304,180 316,198 302,214 282,208" />
      <polygon className={styles.ground} points="128,304 262,300 260,312 132,318" />
    </svg>
  );
}

const ART: Record<ArtName, () => React.JSX.Element> = { cake: Cake, radio: Radio, window: RainWindow, dog: Dog };

export default function Art({ name }: { name: ArtName }) {
  const Picture = ART[name];
  return <Picture />;
}
