import { Suspense } from "react";
import Board from "./Board";

export default function OnTheBoardPage() {
  return (
    <Suspense fallback={null}>
      <Board />
    </Suspense>
  );
}
