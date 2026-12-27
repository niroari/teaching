import TeacherOnly from "@/components/lesson-deck/TeacherOnly";
import TeacherView from "@/components/lesson-deck/TeacherView";
import { PAST_PROGRESSIVE } from "@/lib/data/lessons/past-progressive";

export default function TeacherPage() {
  return (
    <TeacherOnly>
      <TeacherView lesson={PAST_PROGRESSIVE} />
    </TeacherOnly>
  );
}
