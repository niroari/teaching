const GRADE_BY_NUMBER: Record<string, string> = { "7": "ז", "8": "ח", "9": "ט" };

/**
 * One spelling for a class name that students typed freely: ח1, ח-1, ח,1, ח' 1,
 * 1ח, כיתה ח1, 8/1 → ח׳1. Text that is not clearly a class is returned as typed.
 */
export function normalizeClassName(raw: string): string {
  const typed = raw.trim();
  // Only letters and digits matter; quotes, separators, spaces and hidden direction marks do not.
  const text = typed.replace(/[^\p{L}\p{N}]/gu, "").replace(/^(ב?כיתה|כתה)/, "");
  const name = (grade: string, n: string) => `${grade}׳${n ? Number(n) : ""}`;

  // "ח1/2" names two classes: joining the digits would invent class 12.
  const splitNumber = /\d\D+\d/.test(typed);
  const letterFirst = text.match(/^([א-ט])(\d{0,2})$/);
  if (letterFirst && !splitNumber) return name(letterFirst[1], letterFirst[2]);
  const numberFirst = text.match(/^(\d{1,2})([א-ט])$/);
  if (numberFirst) return name(numberFirst[2], numberFirst[1]);
  const digits = text.match(/^([789])(\d)$/);
  if (digits) return name(GRADE_BY_NUMBER[digits[1]], digits[2]);
  return typed;
}
