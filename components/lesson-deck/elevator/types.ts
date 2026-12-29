export type ThingName = "phone" | "umbrella" | "bottle";

/** Closed doors are a solid block: we know. Half-open doors: we are not sure. */
export type Doors = "closed" | "half";

/** Slides of the elevator lesson. Every English string may use {ability} and <not sure>. */
export type ElevatorView =
  | { kind: "stuck"; lines: string[] }
  /** One polite question per click. The Hebrew note comes with the last one. */
  | { kind: "inside"; lines: string[]; questions: string[]; task: string; answers: string[]; hebrew: string[] }
  | { kind: "story"; heading: string; text: string; hebrew: string[] }
  | { kind: "ask"; heading: string; items: { q: string; a: string }[] }
  /** The car moves to a floor with each click, and the floor's words appear. Floors go from top to bottom. */
  | { kind: "floors"; heading: string; legend: string; floors: { time: string; when: string; words: string }[]; order: number[]; hebrew: string }
  /** Click 1 crosses out the wrong sentence and shows the right one, click 2 the words to recognize. */
  | { kind: "wrong"; heading: string; wrong: string; right: string; hebrew: string; recognize: string[]; recognizeHebrew: string }
  /** Click for the answer, click for the next item. */
  | { kind: "count"; heading: string; items: { prompt: string; answer: string }[]; fingers: string[] }
  /** Click 1 opens the doors halfway, click 2 explains the sentence. */
  | {
      kind: "meaning";
      heading: string;
      closed: { label: string; sentence: string };
      half: { label: string; sentence: string };
      same: string;
      also: string;
      hebrew: string;
    }
  /** Three pictures in a row: the form (click 1: negative), two sentences with "maybe" (click 2), a pair task (click 3). */
  | {
      kind: "form";
      heading: string;
      people: string[];
      rows: { yes: string; no: string }[];
      hebrew: string;
      pair: { heading: string; items: { text: string; hebrew: string }[] };
      task: { heading: string; instruction: string; example: string };
    }
  | { kind: "sure"; heading: string; choices: Record<Doors, string>; items: { text: string; doors: Doors }[] }
  | { kind: "exercise"; heading: string; instructions: string[]; example?: [string, string]; items: { text: string; task?: string }[] }
  /** One answer per click. */
  | { kind: "answers"; heading: string; items: { text: string; why?: string }[] }
  /** Click 1 shows the example, click 2 the sentence starters. */
  | { kind: "plan"; heading: string; things: { name: ThingName; label: string }[]; task: string[]; example: string[]; help: string[] }
  | { kind: "report"; heading: string; items: { doors: Doors; sentence: string; use: string }[]; instruction: string }
  /** Three floors of work, from the ground up. The line rises with the timer. */
  | { kind: "work"; heading: string; start: string; tasks: { name: string; minutes: number; text: string }[]; rule: string; finished: string }
  /** One click shows all the answers. */
  | { kind: "key"; heading: string; instruction: string; items: string[] }
  | { kind: "nobody"; lines: string[] }
  /** Sentences whose gap fills in place, one per click. */
  | { kind: "gaps"; heading: string; instructions: string[]; items: { prompt: string; answer: string }[] };

export function elevatorClicks(view: ElevatorView): number {
  switch (view.kind) {
    case "inside":
      return view.answers.length;
    case "floors":
      return view.order.length;
    case "ask":
    case "answers":
    case "gaps":
      return view.items.length;
    case "count":
    case "sure":
      return view.items.length * 2 - 1;
    case "wrong":
    case "meaning":
    case "plan":
      return 2;
    case "form":
      return 3;
    case "key":
      return 1;
    default:
      return 0;
  }
}

/** Slides that replace what they show need more than one page on paper. */
export function elevatorPaperSteps(view: ElevatorView): number[] | null {
  if (view.kind === "meaning") return [0, 2];
  if (view.kind === "form") return [1, 2, 3];
  return null;
}
