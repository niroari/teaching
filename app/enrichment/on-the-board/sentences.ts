/** One hand-set line: size and indent are in board units (see --u in board.module.css). */
export interface Line {
  text: string;
  size: number;
  indent?: number;
}

export interface Sentence {
  id: string;
  lines: Line[];
}

export const CATEGORIES = [
  { id: "criticism", label: "ביקורת" },
  { id: "racism", label: "הכללה או גזענות" },
  { id: "violence", label: "איחול מוות או אלימות" },
] as const;

export const SENTENCES: Sentence[] = [
  { id: "disagree", lines: [{ text: "אני מתנגד", size: 23 }, { text: "לעמדות של טיבי", size: 13, indent: 20 }] },
  {
    id: "unfit",
    lines: [
      { text: "טיבי לא מתאים", size: 17 },
      { text: "לראש ועדה", size: 10, indent: 3 },
      { text: "בגלל דברים שאמר", size: 10, indent: 30 },
    ],
  },
  {
    id: "arab-chair",
    lines: [{ text: "ערבי", size: 26, indent: 2 }, { text: "לא צריך לעמוד בראש ועדה", size: 11.5 }],
  },
  { id: "tibi", lines: [{ text: "אחמד טיבי מת", size: 13, indent: 26 }] },
  { id: "arabs", lines: [{ text: "מוות", size: 12, indent: 8 }, { text: "לערבים", size: 25, indent: 14 }] },
  {
    id: "protesters",
    lines: [
      { text: "כל", size: 15 },
      { text: "מי שמפגין נגד הממשלה", size: 11, indent: 5 },
      { text: "גזען", size: 13, indent: 48 },
    ],
  },
  {
    id: "government",
    lines: [
      { text: "הממשלה הזאת גרועה", size: 13.5 },
      { text: "וצריך להחליף אותה", size: 13.5, indent: 9 },
    ],
  },
  { id: "song", lines: [{ text: "זה רק שיר,", size: 14, indent: 34 }, { text: "כולם שרים", size: 24, indent: 4 }] },
];
