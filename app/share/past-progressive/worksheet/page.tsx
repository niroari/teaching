import Worksheet from "@/components/lesson-deck/Worksheet";
import { sharedCopy } from "@/components/lesson-deck/types";
import { PAST_PROGRESSIVE } from "@/lib/data/lessons/past-progressive";

export default function SharedWorksheetPage() {
  return <Worksheet lesson={sharedCopy(PAST_PROGRESSIVE)} />;
}
