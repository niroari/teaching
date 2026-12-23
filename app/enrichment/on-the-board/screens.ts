import { SENTENCES, type Line, type Sentence } from "./sentences";

/** One screen of the presentation. Two entries of the same kind are two moments of one screen. */
export type Screen =
  | { kind: "opening"; asked: boolean }
  | { kind: "writing" }
  | { kind: "groups" }
  | { kind: "sort"; sentence: Sentence }
  | { kind: "border"; drawn: boolean }
  | { kind: "story" }
  | { kind: "questions" }
  | { kind: "turn" }
  | { kind: "situation"; index: number }
  | { kind: "ending"; wiped: boolean };

export const SCREENS: Screen[] = [
  { kind: "opening", asked: false },
  { kind: "opening", asked: true },
  { kind: "writing" },
  { kind: "groups" },
  ...SENTENCES.map((sentence) => ({ kind: "sort" as const, sentence })),
  { kind: "border", drawn: false },
  { kind: "border", drawn: true },
  { kind: "story" },
  { kind: "questions" },
  { kind: "turn" },
  { kind: "situation", index: 0 },
  { kind: "situation", index: 1 },
  { kind: "situation", index: 2 },
  { kind: "ending", wiped: false },
  { kind: "ending", wiped: true },
];

export const NOTE_QUESTIONS = ["למה לדעתך מישהו כותב משפט כזה?", "מה היה מרגיש תלמיד ערבי שנכנס לכיתה ורואה אותו?"];

export const STORY = [
  "סמיר נוהג באוטובוס עירוני כבר אחת־עשרה שנה. ביום שלישי, בנסיעה האחרונה שלו, עלו חמישה נערים. כולם תיקפו. אחד מהם אפילו אמר ערב טוב.",
  "הם התיישבו מאחור. אחרי שתי תחנות מישהו התחיל לשיר, והאחרים הצטרפו: ״מוות לערבים״. הם תופפו על המושבים וצחקו. אף אחד מהם לא הסתכל על הנהג.",
  "סמיר הסתכל במראה. היו באוטובוס עוד תשעה נוסעים. אישה אחת הגבירה את המוזיקה באוזניות. גבר אחד הביט בסמיר, ואז בחלון.",
  "בתחנה שלהם הנערים ירדו. ״תודה, נהג״, אמר זה שאמר קודם ערב טוב.",
  "בבית שאלה אותו הבת שלו איך היה היום.",
  "״רגיל״, אמר סמיר.",
];

export const STORY_QUESTIONS: Line[] = [
  { text: "מה סמיר יודע על הנערים, ומה הם יודעים עליו?", size: 7.4 },
  { text: "מה ההבדל בין לשיר לבד לבין לשיר ביחד?", size: 7.4, indent: 16 },
  { text: "מי עוד באוטובוס היה יכול לעשות משהו?", size: 7.4, indent: 5 },
];

export const TURN_STEPS = [
  "שלושה מצבים. בכל אחד, בזוגות:",
  "חושבים מה הייתם באמת אומרים או עושים.",
  "כותבים משפט אחד.",
  "שניים או שלושה זוגות מקריאים.",
];

/** `question` is split around the word that gets the red underline. */
export const SITUATIONS: { lines: Line[]; question: [string, string, string] }[] = [
  {
    lines: [
      { text: "חבר שולח", size: 15 },
      { text: "את השיר מהאוטובוס", size: 10, indent: 14 },
      { text: "בקבוצה של הכיתה.", size: 10, indent: 30 },
    ],
    question: ["מה אתם ", "כותבים", " לו?"],
  },
  {
    lines: [
      { text: "כולם סביבך", size: 11, indent: 30 },
      { text: "מתחילים לשיר את זה.", size: 14.5 },
    ],
    question: ["מה אתם ", "עושים", ", גם אם קשה לדבר?"],
  },
  {
    lines: [
      { text: "הכתובת", size: 8, indent: 4 },
      { text: "שוב", size: 14.5, indent: 12 },
      { text: "על הלוח.", size: 8, indent: 34 },
      { text: "אתם הראשונים שנכנסים.", size: 5.5, indent: 46 },
    ],
    question: ["מה אתם עושים ", "קודם", "?"],
  },
];
