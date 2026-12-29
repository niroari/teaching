import Worksheet from "@/components/lesson-deck/Worksheet";
import { MODALS } from "@/lib/data/lessons/modals";

export default function WorksheetPage() {
  return <Worksheet lesson={MODALS} />;
}
