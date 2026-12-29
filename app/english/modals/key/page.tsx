import AnswerKey from "@/components/lesson-deck/AnswerKey";
import TeacherOnly from "@/components/lesson-deck/TeacherOnly";
import { MODALS } from "@/lib/data/lessons/modals";

export default function KeyPage() {
  return (
    <TeacherOnly>
      <AnswerKey lesson={MODALS} />
    </TeacherOnly>
  );
}
