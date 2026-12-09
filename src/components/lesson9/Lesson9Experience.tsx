"use client";

import { useCallback, useState } from "react";
import { Case1 } from "@/components/lesson9/Case1";
import { Case2 } from "@/components/lesson9/Case2";
import { Case3 } from "@/components/lesson9/Case3";
import { Case4 } from "@/components/lesson9/Case4";
import { Case5 } from "@/components/lesson9/Case5";
import { Case6 } from "@/components/lesson9/Case6";
import { Challenge } from "@/components/lesson9/Challenge";
import { ColdCase } from "@/components/lesson9/ColdCase";
import { Finale } from "@/components/lesson9/Finale";
import { Lesson9Closing } from "@/components/lesson9/Lesson9Closing";
import { ModelInspectionShell } from "@/components/lesson9/ModelInspectionShell";
import { Opening } from "@/components/lesson9/Opening";
import { useModelInspectionGates } from "@/components/lesson9/useModelInspectionGates";
import { useLessonSteps } from "@/components/lesson/useLessonSteps";
import { useLessonAnalytics } from "@/lib/analytics/useLessonAnalytics";
import {
  LESSON9_STEP_IDS,
  STEP_SPINE,
  type Lesson9StepId,
  type OpeningComplaintId,
} from "@/lib/lesson9-data";

export function Lesson9Experience() {
  const { step, next, prev, totalSteps } = useLessonSteps(
    LESSON9_STEP_IDS.length,
  );
  useLessonAnalytics({ lessonId: "9", step, totalSteps });
  const { isComplete, markComplete, prefersReducedMotion } =
    useModelInspectionGates(LESSON9_STEP_IDS);
  const current = LESSON9_STEP_IDS[step] as Lesson9StepId;

  const [reach, setReach] = useState<Partial<Record<Lesson9StepId, number>>>(
    {},
  );
  const [pickedComplaints, setPickedComplaints] = useState<
    ReadonlySet<OpeningComplaintId>
  >(() => new Set());
  const [diagnosisScore, setDiagnosisScore] = useState(0);

  const onGate = useCallback(() => {
    markComplete(current);
  }, [markComplete, current]);

  const onSpineReach = useCallback(
    (index: number) => {
      setReach((prev) =>
        (prev[current] ?? -1) >= index ? prev : { ...prev, [current]: index },
      );
    },
    [current],
  );

  const onDiagnosisScore = useCallback((delta: number) => {
    setDiagnosisScore((s) => s + delta);
  }, []);

  const spine = STEP_SPINE[current];
  const litThrough = Math.max(spine.base, reach[current] ?? -1);

  const gateOpen = isComplete(current);
  const shared = {
    onContinue: next,
    gateOpen,
    onGate,
    reducedMotion: prefersReducedMotion,
    onSpineReach,
    pickedComplaints,
    onPickedComplaints: (ids: ReadonlySet<string>) =>
      setPickedComplaints(ids as ReadonlySet<OpeningComplaintId>),
    diagnosisScore,
    onDiagnosisScore,
    spineExtras: spine.extras,
  };

  let content: React.ReactNode;
  switch (current) {
    case "opening":
      content = <Opening key="opening" {...shared} />;
      break;
    case "case-1":
      content = <Case1 key="case-1" {...shared} />;
      break;
    case "case-2":
      content = <Case2 key="case-2" {...shared} />;
      break;
    case "case-3":
      content = <Case3 key="case-3" {...shared} />;
      break;
    case "case-4":
      content = <Case4 key="case-4" {...shared} />;
      break;
    case "case-5":
      content = <Case5 key="case-5" {...shared} />;
      break;
    case "case-6":
      content = <Case6 key="case-6" {...shared} />;
      break;
    case "finale":
      content = <Finale key="finale" {...shared} />;
      break;
    case "cold-case":
      content = <ColdCase key="cold-case" {...shared} />;
      break;
    case "challenge":
      content = <Challenge key="challenge" {...shared} />;
      break;
    case "closing":
      content = <Lesson9Closing key="closing" {...shared} />;
      break;
    default:
      content = null;
  }

  return (
    <ModelInspectionShell
      step={step}
      totalSteps={totalSteps}
      onPrev={prev}
      onNext={next}
      canNext={step < totalSteps - 1}
      litThrough={litThrough}
      highlightIndex={spine.highlight}
      spineExtras={spine.extras}
      spineTappable={current === "opening"}
    >
      {content}
    </ModelInspectionShell>
  );
}
