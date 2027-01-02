"use client";

import React, { useMemo, useState } from "react";
import { Download, RefreshCw, RotateCcw, Trash2, Undo2 } from "lucide-react";
import { Badge, EmptyState, Spinner, btn } from "@/components/site/ui";
import type { MissionTeam } from "@/lib/data/mission-new-home";
import { normalizeClassName } from "@/lib/class-name";
import { useStoredValue } from "@/lib/hooks/useStoredValue";
import { downloadXlsx } from "@/lib/xlsx";

type Status = MissionTeam["status"];
type Column = "name" | "class" | "status" | "score" | "gradedAt";
type Sort = "class" | "gradedAt";

const COLUMNS: { id: Column; label: string; width: number }[] = [
  { id: "name", label: "שם התלמיד/ה", width: 26 },
  { id: "class", label: "כיתה", width: 10 },
  { id: "status", label: "מצב הגשה", width: 18 },
  { id: "score", label: "ציון", width: 10 },
  { id: "gradedAt", label: "תאריך בדיקה", width: 18 },
];

const STATUS: Record<Status, { label: string; tone: "neutral" | "warning" | "success" }> = {
  draft: { label: "טרם הוגש", tone: "neutral" },
  submitted: { label: "הוגש, ממתין לבדיקה", tone: "warning" },
  graded: { label: "נבדק", tone: "success" },
};

interface Row {
  key: string;
  uid: string;
  name: string;
  studentClass: string;
  teamId: string;
  status: Status;
  score: number | null;
  /** When the grade was last saved, in seconds. */
  gradedAt: number | null;
}

const formatDate = (seconds: number) =>
  new Date(seconds * 1000).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short" });

// The teacher's own wording for the export. Kept in this browser only; the
// students' records are never changed.
interface Edits {
  headers: Partial<Record<Column, string>>;
  names: Record<string, string>;
  /** Keys of rows the teacher took out of the table. */
  removed: string[];
}

function parseEdits(raw: string | null): Edits {
  try {
    const v = JSON.parse(raw ?? "") as Partial<Edits> | null;
    return { headers: v?.headers ?? {}, names: v?.names ?? {}, removed: v?.removed ?? [] };
  } catch {
    return { headers: {}, names: {}, removed: [] };
  }
}

const inputClass =
  "w-full rounded-md border border-line bg-card px-2 py-1.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle hover:border-line-strong focus:border-fg-muted";

export default function MissionRosterTable({
  teams,
  loading,
  onReload,
  storageKey = "mission-roster-edits",
}: {
  teams: MissionTeam[];
  loading: boolean;
  onReload: () => void;
  storageKey?: string;
}) {
  const [raw, setRaw] = useStoredValue(storageKey);
  const edits = useMemo(() => parseEdits(raw), [raw]);
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [sort, setSort] = useState<Sort>("class");
  const [showRemoved, setShowRemoved] = useState(false);

  const update = (change: (e: Edits) => Edits) => setRaw((prev) => JSON.stringify(change(parseEdits(prev))));

  // One row per student. Sorted by the registered name, so rows stay put while a name is edited.
  const allRows = useMemo<Row[]>(
    () =>
      teams
        .flatMap((t) =>
          t.members.map((m) => ({
            key: `${t.id}-${m.uid}`,
            uid: m.uid,
            name: m.name,
            studentClass: normalizeClassName(m.studentClass),
            teamId: t.id,
            status: t.status,
            // A work returned for revision keeps its old score on the team; it is not final.
            score: t.status === "graded" ? t.scoreTeacher ?? null : null,
            gradedAt: t.status === "graded" ? t.gradedAt?.seconds ?? null : null,
          })),
        )
        .sort(
          (a, b) =>
            a.studentClass.localeCompare(b.studentClass, "he", { numeric: true }) ||
            a.name.localeCompare(b.name, "he"),
        ),
    [teams],
  );

  const removedKeys = useMemo(() => new Set(edits.removed), [edits.removed]);
  const rows = useMemo(() => allRows.filter((r) => !removedKeys.has(r.key)), [allRows, removedKeys]);
  const removedRows = allRows.filter((r) => removedKeys.has(r.key));

  const classes = useMemo(() => [...new Set(rows.map((r) => r.studentClass))], [rows]);
  // Removing the last row of the chosen class takes the class off the list: show all again.
  const activeClass = classes.includes(classFilter) ? classFilter : "all";

  const repeated = useMemo(() => {
    const count = new Map<string, number>();
    for (const r of rows) count.set(r.uid, (count.get(r.uid) ?? 0) + 1);
    return new Set([...count].filter(([, n]) => n > 1).map(([uid]) => uid));
  }, [rows]);

  const filtered = rows.filter(
    (r) =>
      (activeClass === "all" || r.studentClass === activeClass) &&
      (statusFilter === "all" || r.status === statusFilter),
  );
  // Newest grades first, works without a grade last. The sort is stable, so ties keep the class and name order.
  const shown =
    sort === "gradedAt" ? [...filtered].sort((a, b) => (b.gradedAt ?? 0) - (a.gradedAt ?? 0)) : filtered;

  const header = (c: (typeof COLUMNS)[number]) => edits.headers[c.id]?.trim() || c.label;
  const nameOf = (r: Row) => edits.names[r.uid]?.trim() || r.name;
  const edited = Object.keys(edits.headers).length > 0 || Object.keys(edits.names).length > 0;

  const exportTable = () =>
    downloadXlsx(`mission-grades-${new Date().toISOString().slice(0, 10)}.xlsx`, {
      sheetName: "משימת בית חדש",
      headers: COLUMNS.map(header),
      rows: shown.map((r) => [nameOf(r), r.studentClass, STATUS[r.status].label, r.score, r.gradedAt && formatDate(r.gradedAt)]),
      widths: COLUMNS.map((c) => c.width),
    });

  const reset = () => {
    if (window.confirm("לבטל את כל השינויים בשמות העמודות ובשמות התלמידים?")) {
      update((x) => ({ ...x, headers: {}, names: {} }));
    }
  };

  const remove = (key: string) => update((x) => ({ ...x, removed: [...new Set([...x.removed, key])] }));
  const restore = (key: string) => update((x) => ({ ...x, removed: x.removed.filter((k) => k !== key) }));

  return (
    <section className="space-y-4 rounded-lg border border-line bg-card p-4 text-right" dir="rtl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1 text-xs font-medium text-fg-muted">
            <span className="block">כיתה</span>
            <select value={activeClass} onChange={(e) => setClassFilter(e.target.value)} className={`${inputClass} min-w-28`}>
              <option value="all">כל הכיתות</option>
              {classes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs font-medium text-fg-muted">
            <span className="block">מצב הגשה</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as Status | "all")}
              className={`${inputClass} min-w-44`}
            >
              <option value="all">הכול</option>
              {(Object.keys(STATUS) as Status[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS[s].label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs font-medium text-fg-muted">
            <span className="block">סידור</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${inputClass} min-w-44`}>
              <option value="class">לפי כיתה ושם</option>
              <option value="gradedAt">לפי תאריך בדיקה, האחרונים קודם</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onReload} className={btn.ghost}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} strokeWidth={1.75} /> רענון
          </button>
          {edited && (
            <button type="button" onClick={reset} className={btn.ghost}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} /> ביטול שינויי השמות
            </button>
          )}
          <button type="button" onClick={exportTable} disabled={shown.length === 0} className={btn.primary}>
            <Download className="h-4 w-4" strokeWidth={1.75} /> ייצוא לאקסל ({shown.length})
          </button>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-fg-muted">
        אפשר לערוך את כותרות העמודות ואת שמות התלמידים ולהסיר שורות לפני הייצוא. השינויים נשמרים בדפדפן הזה בלבד: השמות
        והעבודות במערכת לא משתנים ולא נמחקים.
        מיוצאות רק השורות שמוצגות. תלמידים שלא פתחו צוות ולא הצטרפו לצוות לא מופיעים כאן.
      </p>

      {loading && rows.length === 0 ? (
        <Spinner className="mx-auto" />
      ) : shown.length === 0 ? (
        <EmptyState title="אין תלמידים להצגה" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm text-fg">
            <thead>
              <tr className="border-b border-line-strong">
                {COLUMNS.map((c) => (
                  <th key={c.id} scope="col" className={`p-2 ${c.id === "name" ? "w-1/3" : ""}`}>
                    <input
                      value={edits.headers[c.id] ?? c.label}
                      placeholder={c.label}
                      aria-label={`כותרת העמודה ${c.label}`}
                      onChange={(e) => update((x) => ({ ...x, headers: { ...x.headers, [c.id]: e.target.value } }))}
                      className={`${inputClass} font-semibold`}
                    />
                  </th>
                ))}
                <th scope="col" className="w-12 p-2">
                  <span className="sr-only">הסרה</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.key} className="border-b border-line">
                  <td className="p-2">
                    <input
                      value={edits.names[r.uid] ?? r.name}
                      placeholder={r.name}
                      aria-label={`השם של ${r.name} בייצוא`}
                      onChange={(e) => update((x) => ({ ...x, names: { ...x.names, [r.uid]: e.target.value } }))}
                      className={inputClass}
                    />
                    {(nameOf(r) !== r.name || repeated.has(r.uid)) && (
                      <p className="mt-1 text-xs text-fg-muted">
                        {[
                          nameOf(r) !== r.name && `במערכת: ${r.name}`,
                          repeated.has(r.uid) && `רשום ביותר מצוות אחד (כאן: ${r.teamId})`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </td>
                  <td className="p-2 px-4">{r.studentClass}</td>
                  <td className="p-2 px-4">
                    <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge>
                  </td>
                  <td className="p-2 px-4 font-semibold tabular-nums">{r.score ?? <span className="text-fg-subtle">—</span>}</td>
                  <td className="whitespace-nowrap p-2 px-4 tabular-nums text-fg-muted">
                    {r.gradedAt ? formatDate(r.gradedAt) : <span className="text-fg-subtle">—</span>}
                  </td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => remove(r.key)}
                      aria-label={`הסרת השורה של ${nameOf(r)}`}
                      title="הסרה מהטבלה"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-danger-soft hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {removedRows.length > 0 && (
        <div className="space-y-2">
          <button type="button" aria-expanded={showRemoved} onClick={() => setShowRemoved((v) => !v)} className={btn.ghost}>
            {showRemoved ? "הסתרת השורות שהוסרו" : "הצגת השורות שהוסרו"} ({removedRows.length})
          </button>
          {showRemoved && (
            <ul className="divide-y divide-line rounded-md border border-line bg-subtle">
              {removedRows.map((r) => (
                <li key={r.key} className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-sm text-fg-muted">
                  <span>
                    {[nameOf(r), r.studentClass, `צוות ${r.teamId}`, STATUS[r.status].label, r.score !== null && `ציון ${r.score}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => restore(r.key)}
                    aria-label={`החזרת השורה של ${nameOf(r)}`}
                    className={btn.ghost}
                  >
                    <Undo2 className="h-4 w-4" strokeWidth={1.75} /> החזרה לטבלה
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
