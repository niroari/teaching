import PrintSlides from "@/components/lesson-deck/PrintSlides";
import TeacherOnly from "@/components/lesson-deck/TeacherOnly";
import { withoutNotes } from "@/components/lesson-deck/types";
import { PAST_PROGRESSIVE } from "@/lib/data/lessons/past-progressive";

export default function SlidesPage() {
  return (
    <TeacherOnly>
      <PrintSlides lesson={withoutNotes(PAST_PROGRESSIVE)} />
    </TeacherOnly>
  );
}
