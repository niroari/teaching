import PaperBar from "../PaperBar";
import styles from "../paper.module.css";
import { CATEGORIES, SENTENCES } from "../sentences";
import { NOTE_QUESTIONS } from "../screens";

export default function PrintPage() {
  return (
    <div dir="rtl" className={styles.desk}>
      <PaperBar />

      <p className={styles.howMany}>דף אחד לכל קבוצה. גוזרים לפי הקווים.</p>
      <section className={styles.sheet} aria-label="כרטיסי מיון">
        <div className={styles.headings}>
          {CATEGORIES.map((c) => (
            <h2 key={c.id}>{c.label}</h2>
          ))}
        </div>
        <div className={styles.cards}>
          {SENTENCES.map((s) => (
            <p key={s.id}>{s.lines.map((l) => l.text).join(" ")}</p>
          ))}
        </div>
      </section>

      <p className={styles.howMany}>דף אחד לכל ארבעה תלמידים, לתחילת השיעור.</p>
      <section className={`${styles.sheet} ${styles.notes}`} aria-label="פתקי כתיבה">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <p>{NOTE_QUESTIONS[0]}</p>
            <p>{NOTE_QUESTIONS[1]}</p>
            <small>בלי שם</small>
          </div>
        ))}
      </section>

      <p className={styles.howMany}>דף אחד לכל שישה תלמידים, לסוף השיעור.</p>
      <section className={`${styles.sheet} ${styles.exits}`} aria-label="פתקי יציאה">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i}>
            <p>משפט שאני לוקח איתי, או שאלה שנשארה לי:</p>
          </div>
        ))}
      </section>
    </div>
  );
}
