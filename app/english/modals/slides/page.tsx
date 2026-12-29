import PrintSlides from "@/components/lesson-deck/PrintSlides";
import TeacherOnly from "@/components/lesson-deck/TeacherOnly";
import { withoutNotes } from "@/components/lesson-deck/types";
import { MODALS } from "@/lib/data/lessons/modals";

export default function SlidesPage() {
  return (
    <TeacherOnly>
      <PrintSlides lesson={withoutNotes(MODALS)} />
    </TeacherOnly>
  );
}
