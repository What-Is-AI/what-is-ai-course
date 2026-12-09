"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import {
  ModelInspectionFrame,
  ModelInspectionLine,
  ModelInspectionTitle,
} from "@/components/lesson9/ModelInspectionFrame";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import { BASE_MODEL_CONTINUATION } from "@/lib/lesson9-data";
import { useLesson9StepCopy } from "@/lib/useLesson9Copy";

type Phase = "predict" | "screen1" | "screen2";

export function Lesson9Closing({ onGate }: Lesson9StepProps) {
  const copy = useLesson9StepCopy().closing;
  const [phase, setPhase] = useState<Phase>("predict");
  const [prediction, setPrediction] = useState<string | null>(null);

  useEffect(() => {
    onGate();
  }, [onGate]);

  return (
    <ModelInspectionFrame className="mi-closing">
      <ModelInspectionTitle>{copy.title}</ModelInspectionTitle>

      {phase === "predict" ? (
        <>
          <ChoiceGroup
            legend={copy.predictionPrompt}
            options={[
              { id: "excuse", label: copy.predictionOptions.excuse },
              { id: "refusal", label: copy.predictionOptions.refusal },
              { id: "other", label: copy.predictionOptions.other },
            ]}
            value={prediction}
            onChange={(id) => {
              setPrediction(id);
              setPhase("screen1");
            }}
            lockOnAnswer
          />
        </>
      ) : null}

      {phase === "screen1" ? (
        <>
          <ModelInspectionLine>{copy.screen1.title}</ModelInspectionLine>
          <div className="mi-panel mi-mono space-y-1">
            {BASE_MODEL_CONTINUATION.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <HonestyChip kind="baseModel" />
          <ModelInspectionLine>{copy.screen1.explain}</ModelInspectionLine>
          <div className="mi-continue mt-6">
            <button
              type="button"
              className="mi-btn"
              onClick={() => setPhase("screen2")}
            >
              Continue
            </button>
          </div>
        </>
      ) : null}

      {phase === "screen2" ? (
        <>
          <ModelInspectionLine>{copy.screen2.title}</ModelInspectionLine>
          <ModelInspectionLine>{copy.screen2.body}</ModelInspectionLine>
          <div className="mi-closing-cta mt-8 flex flex-wrap gap-3">
            <span className="mi-btn" aria-disabled>
              {copy.nextLabel} · Coming soon
            </span>
            <Link href="/" className="mi-btn-secondary inline-flex">
              Back home
            </Link>
          </div>
        </>
      ) : null}
    </ModelInspectionFrame>
  );
}
