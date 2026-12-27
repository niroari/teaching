import AnswerKey from "@/components/lesson-deck/AnswerKey";
import TeacherOnly from "@/components/lesson-deck/TeacherOnly";
import { PAST_PROGRESSIVE } from "@/lib/data/lessons/past-progressive";

export default function KeyPage() {
  return (
    <TeacherOnly>
      <AnswerKey lesson={PAST_PROGRESSIVE} />
    </TeacherOnly>
  );
}
