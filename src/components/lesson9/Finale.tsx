"use client";

import { useEffect, useState } from "react";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import {
  ModelInspectionContinue,
  ModelInspectionFrame,
  ModelInspectionLine,
  ModelInspectionTitle,
} from "@/components/lesson9/ModelInspectionFrame";
import { ProbabilityList } from "@/components/lesson9/ProbabilityList";
import { StreamedReply } from "@/components/lesson9/StreamedReply";
import { TokenChips } from "@/components/lesson9/TokenChips";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import { interpolate } from "@/i18n/translate";
import {
  DIAGNOSIS_TOTAL,
  EXCUSE_PROBS_PLAIN,
  EXCUSE_PROMPT,
  FINALE_AUTOPLAY,
  FINALE_HAND_TOKEN,
  PIPELINE_LAYERS_INDEX,
  STRAWBERRY_TOKENS,
} from "@/lib/lesson9-data";
import { useLesson9Chrome, useLesson9StepCopy } from "@/lib/useLesson9Copy";

type Phase = "hand" | "autoplay" | "same" | "score";

const HAND_STAGES = [
  "input",
  "tokens",
  "layers",
  "probabilities",
  "pick",
  "addRepeat",
] as const;

export function Finale({
  onContinue,
  gateOpen,
  onGate,
  reducedMotion,
  onSpineReach,
  diagnosisScore = 0,
}: Lesson9StepProps) {
  const copy = useLesson9StepCopy().finale;
  const chrome = useLesson9Chrome();
  const [phase, setPhase] = useState<Phase>("hand");
  const [handStep, setHandStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [sameAnswer, setSameAnswer] = useState<string | null>(null);
  const [autoDone, setAutoDone] = useState(false);

  useEffect(() => {
    if (phase === "score" && !gateOpen) onGate();
  }, [phase, gateOpen, onGate]);

  useEffect(() => {
    if (handStep >= 2) onSpineReach?.(PIPELINE_LAYERS_INDEX);
  }, [handStep, onSpineReach]);

  const stageCopy = copy.phases.a.stages;
  const currentStage = HAND_STAGES[Math.min(handStep, HAND_STAGES.length - 1)];

  return (
    <ModelInspectionFrame>
      <ModelInspectionTitle>{copy.title}</ModelInspectionTitle>

      {phase === "hand" ? (
        <>
          <ModelInspectionLine>{copy.phases.a.title}</ModelInspectionLine>
          <p className="mi-tag is-active">
            {handStep + 1} / {HAND_STAGES.length}:{" "}
            {chrome.spine.nodes[currentStage]}
          </p>
          <p className="mi-line">
            <strong>{stageCopy[currentStage].name}</strong>
            {stageCopy[currentStage].from
              ? ` (${stageCopy[currentStage].from})`
              : ""}
            : {stageCopy[currentStage].text}
          </p>
          {currentStage === "input" ? (
            <p className="mi-panel mi-mono">{EXCUSE_PROMPT}</p>
          ) : null}
          {currentStage === "tokens" ? (
            <TokenChips
              tokens={STRAWBERRY_TOKENS.map((t) => t.text)}
              ariaLabel="Tokens"
            />
          ) : null}
          {currentStage === "probabilities" ? (
            <ProbabilityList set={EXCUSE_PROBS_PLAIN} />
          ) : null}
          {currentStage === "pick" ? (
            <div className="mi-actions">
              <button
                type="button"
                className="mi-btn"
                onClick={() => setPicked(FINALE_HAND_TOKEN)}
              >
                Pick “{FINALE_HAND_TOKEN}”
              </button>
              {picked ? (
                <p className="mi-hint" role="status">
                  Picked: {picked}
                </p>
              ) : null}
            </div>
          ) : null}
          {currentStage === "addRepeat" && picked ? (
            <p className="mi-line">
              “{picked}” joins the sequence. The loop starts again.
            </p>
          ) : null}
          <HonestyChip kind="illustrative" />
          <div className="mi-continue mt-6">
            <button
              type="button"
              className="mi-btn"
              disabled={currentStage === "pick" && !picked}
              onClick={() => {
                if (handStep < HAND_STAGES.length - 1) {
                  setHandStep((s) => s + 1);
                } else {
                  setPhase("autoplay");
                }
              }}
            >
              {handStep < HAND_STAGES.length - 1 ? "Next stage" : "Continue"}
            </button>
          </div>
        </>
      ) : null}

      {phase === "autoplay" ? (
        <>
          <ModelInspectionLine>{copy.phases.b.title}</ModelInspectionLine>
          <button
            type="button"
            className="mi-btn mb-4"
            onClick={() => setAutoDone(true)}
          >
            {copy.phases.b.button}
          </button>
          {autoDone ? (
            <>
              <StreamedReply
                chunks={FINALE_AUTOPLAY}
                label="Autoplay reply"
                reducedMotion={reducedMotion}
              />
              <ModelInspectionLine>{copy.phases.b.explain}</ModelInspectionLine>
              <HonestyChip kind="example" />
              <div className="mi-continue mt-6">
                <button
                  type="button"
                  className="mi-btn"
                  onClick={() => setPhase("same")}
                >
                  Continue
                </button>
              </div>
            </>
          ) : null}
        </>
      ) : null}

      {phase === "same" ? (
        <>
          <ModelInspectionLine>{copy.phases.c.title}</ModelInspectionLine>
          <ChoiceGroup
            legend={copy.phases.c.question}
            options={[
              { id: "different", label: copy.phases.c.options.different },
              { id: "same", label: copy.phases.c.options.same },
              { id: "learning", label: copy.phases.c.options.learning },
            ]}
            value={sameAnswer}
            onChange={setSameAnswer}
            correctId="same"
          />
          {sameAnswer ? (
            <>
              <div className="mi-reveal mt-4">
                <p className="mi-line">
                  <strong>{copy.phases.c.theSameLabel}:</strong>{" "}
                  {copy.phases.c.theSame}
                </p>
                <p className="mi-line">
                  <strong>{copy.phases.c.differentLabel}:</strong>{" "}
                  {copy.phases.c.different}
                </p>
                {sameAnswer === "learning" ? (
                  <p className="mi-hint">{copy.phases.c.feedbackLearning}</p>
                ) : null}
                <p className="mi-hint">{copy.phases.c.openWeight}</p>
              </div>
              <div className="mi-continue mt-6">
                <button
                  type="button"
                  className="mi-btn"
                  onClick={() => setPhase("score")}
                >
                  Continue
                </button>
              </div>
            </>
          ) : null}
        </>
      ) : null}

      {phase === "score" ? (
        <>
          <ModelInspectionLine>{copy.phases.d.title}</ModelInspectionLine>
          <p className="mi-pivot">
            {interpolate(copy.phases.d.score, {
              score: diagnosisScore,
              total: DIAGNOSIS_TOTAL,
            })}
          </p>
          <p className="mi-line">{copy.phases.d.takeaway}</p>
          <ModelInspectionContinue
            onClick={onContinue}
            disabled={!gateOpen}
          />
        </>
      ) : null}
    </ModelInspectionFrame>
  );
}
