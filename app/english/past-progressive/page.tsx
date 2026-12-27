import LessonDeck from "@/components/lesson-deck/LessonDeck";
import { withoutNotes } from "@/components/lesson-deck/types";
import { PAST_PROGRESSIVE } from "@/lib/data/lessons/past-progressive";

export default function PastProgressivePage() {
  return <LessonDeck lesson={withoutNotes(PAST_PROGRESSIVE)} />;
}
