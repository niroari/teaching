import TeacherOnly from "@/components/lesson-deck/TeacherOnly";
import TeacherView from "@/components/lesson-deck/TeacherView";
import { MODALS } from "@/lib/data/lessons/modals";

export default function TeacherPage() {
  return (
    <TeacherOnly>
      <TeacherView lesson={MODALS} />
    </TeacherOnly>
  );
}
