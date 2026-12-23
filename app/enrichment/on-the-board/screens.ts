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

export const SITUATIONS: { lines: Line[]; prompt: string }[] = [
  {
    lines: [
      { text: "חבר שולח", size: 21 },
      { text: "את זה בקבוצה.", size: 13, indent: 27 },
    ],
    prompt: "בזוגות: כתבו משפט אחד שהייתם באמת שולחים לו.",
  },
  {
    lines: [
      { text: "כולם סביבך", size: 12, indent: 30 },
      { text: "מתחילים לשיר.", size: 20 },
    ],
    prompt: "ומה עושים אם לא מצליחים להגיד כלום?",
  },
  {
    lines: [
      { text: "הכתובת", size: 10, indent: 4 },
      { text: "שוב", size: 21, indent: 12 },
      { text: "על הלוח.", size: 10, indent: 40 },
    ],
    prompt: "אתם הראשונים שנכנסים לכיתה.",
  },
];
