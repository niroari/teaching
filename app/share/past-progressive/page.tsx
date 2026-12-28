import LessonDeck from "@/components/lesson-deck/LessonDeck";
import { sharedCopy, withoutNotes } from "@/components/lesson-deck/types";
import { PAST_PROGRESSIVE } from "@/lib/data/lessons/past-progressive";

export default function SharedPastProgressivePage() {
  return <LessonDeck lesson={withoutNotes(sharedCopy(PAST_PROGRESSIVE))} />;
}
