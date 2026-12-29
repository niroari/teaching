import { elevatorClicks, elevatorPaperSteps, type ElevatorView } from "./elevator/types";

/**
 * A lesson is data; the layouts in SlideView.tsx draw it.
 *
 * Text markup, used in every English string:
 *   {was}      was / were (cobalt)
 *   cook[ing]  the -ing ending (red, underlined)
 *   ___        a blank to fill in
 *   In the elevator lesson {can} marks ability and <might> marks "not sure".
 * In Hebrew strings, `backticks` wrap English so the punctuation around it stays in place.
 */
export type ArtName = "cake" | "radio" | "window" | "dog";

export type Layout =
  /** One moment in time, almost nothing else. */
  | { kind: "moment"; time: string; rest: string }
  | { kind: "headline"; lines: string[]; ask: string; instructions: string[]; example: string; hebrew?: string; art: ArtName }
  /** Click 1 colors the grammar inside the text. */
  | { kind: "reading"; heading: string; text: string; hebrew?: string; art: ArtName[] }
  | { kind: "questions"; heading: string; items: { q: string; a: string }[] }
  /** A question about one moment. Click 1 sends the bar across the line, click 2 answers. */
  | { kind: "timeline"; time: string; question: string[]; before: string; after: string; sentence: string; hebrew: string[] }
  /** Click 1 shows the negative, click 2 the pair task. */
  | { kind: "forms"; heading: string; rows: { who: string; be: string; not: string; verb: string }[]; hebrew: string; pairTask: { instruction: string; example: string } }
  /** Click 1 moves was / were in front of the subject. */
  | { kind: "inversion"; subject: string; be: string; rest: string; hebrew: string; answers: string[]; whQuestion: string; whHebrew: string }
  | { kind: "spelling"; heading: string; items: { base: string; form: string; hebrew: string }[] }
  /** What is coming: each activity and how it is done. */
  | { kind: "agenda"; heading: string; items: { what: string; how: string }[] }
  /** One item at a time: click for the answer, click for the next item. */
  | { kind: "drill"; instruction: string; fingers?: boolean; items: { prompt: string; answer: string }[] }
  | { kind: "exercise"; heading: string; frame?: string; instructions: string[]; example?: string; items: { text: string; task?: string }[] }
  | { kind: "answers"; heading: string; frame?: string; items: { text: string; why?: string }[] }
  | {
      kind: "roles";
      heading: string;
      roles: { name: string; hebrew: string; lines: string[] }[];
      rule: string;
    }
  | { kind: "report"; sentence: string; instructions: string[] }
  | { kind: "workplan"; tasks: { name: string; minutes: number; instruction: string }[]; rule: string; finished: string }
  /** Short answers to worksheet tasks; one click shows them all. */
  | { kind: "key"; heading: string; instruction: string; items: string[] }
  | { kind: "finale"; lines: string[]; art: ArtName }
  /** Sentences with a gap that fills in place, one per click. */
  | { kind: "gaps"; heading: string; frame: string; items: { before: string; answer: string; after: string }[] }
  /** The slides of the elevator lesson (elevator/ElevatorSlide.tsx). */
  | { kind: "elevator"; view: ElevatorView };

export interface Notes {
  say: string[];
  students: string;
  expect: string[];
  mistake: string;
  /** What to shorten when time is running out. */
  cut: string;
  extra?: string[];
}

export interface Slide {
  id: number;
  /** Shown in the overview, on the projected screen: never give an answer away here. */
  title: string;
  stage: string;
  /** Lesson minutes, from – to. */
  minutes: [number, number];
  dark?: boolean;
  timer?: { seconds: number; fromStep?: number };
  layout: Layout;
  notes: Notes;
}

/** What the presentation page receives: everything except the teacher's notes. */
export type ShownSlide = Omit<Slide, "notes">;

export interface Stage {
  id: string;
  name: string;
  minutes: [number, number];
}

export interface Worksheet {
  title: string;
  a: { minutes: number; instruction: string; example: string; items: { text: string; verb: string }[] };
  b: { minutes: number; instruction: string; title: string; text: string };
  c: { minutes: number; instructions: string[]; sentences: number; prompts?: string[]; question?: string; checklist: string[] };
  extension: string;
  support: { table: [string, string][]; starters: string[]; note: string; fold?: string };
}

export interface KeySection {
  title: string;
  note?: string;
  items: string[];
}

export interface Lesson {
  id: string;
  title: string;
  /** Its own palette and slides. Without it: the Past Progressive look. */
  look?: "elevator";
  /** Where the lesson lives, and where "exit" leads. */
  path: string;
  exit: string;
  /** The open copy under /share: no way into the site, no teacher pages. */
  shared?: boolean;
  length: number;
  stages: Stage[];
  slides: Slide[];
  /** Slide ids outside the normal order, opened with B or from the overview. */
  backup: number;
  worksheet: Worksheet;
  /** Hebrew line at the top of the answer key. */
  keyNote: string;
  key: KeySection[];
}

export type ShownLesson = Pick<Lesson, "id" | "title" | "look" | "path" | "exit" | "shared" | "length" | "stages" | "backup"> & {
  slides: ShownSlide[];
};

export function withoutNotes(lesson: Lesson): ShownLesson {
  const { id, title, look, path, exit, shared, length, stages, backup } = lesson;
  const slides = lesson.slides.map(({ id, title, stage, minutes, dark, timer, layout }) => ({
    id,
    title,
    stage,
    minutes,
    dark,
    timer,
    layout,
  }));
  return { id, title, look, path, exit, shared, length, stages, backup, slides };
}

/** The same lesson at its open address. */
export function sharedCopy(lesson: Lesson): Lesson {
  return { ...lesson, path: `/share/${lesson.id}`, shared: true };
}

/** How many clicks a slide takes before the next one. */
export function clicksIn(layout: Layout): number {
  switch (layout.kind) {
    case "reading":
    case "key":
      return 1;
    case "timeline":
    case "forms":
      return 2;
    case "inversion":
      return 3;
    case "drill":
      return layout.items.length * 2 - 1;
    case "questions":
    case "spelling":
    case "answers":
    case "gaps":
      return layout.items.length;
    case "elevator":
      return elevatorClicks(layout.view);
    default:
      return 0;
  }
}

/** On paper: the clicks that need a page of their own. Usually only the last one, with every answer. */
export function paperSteps(layout: Layout): number[] {
  return (layout.kind === "elevator" && elevatorPaperSteps(layout.view)) || [clicksIn(layout)];
}
