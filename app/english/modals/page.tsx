import LessonDeck from "@/components/lesson-deck/LessonDeck";
import { withoutNotes } from "@/components/lesson-deck/types";
import { MODALS } from "@/lib/data/lessons/modals";

export default function ModalsPage() {
  return <LessonDeck lesson={withoutNotes(MODALS)} />;
}
