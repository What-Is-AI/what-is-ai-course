"use client";

import { Fragment, useId, useState } from "react";
import {
  DIAGNOSE_TARGETS,
  type DiagnoseTargetId,
} from "@/lib/lesson9-data";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

type Props = {
  wrongPrompt: string;
  causePrompt: string;
  wrongAnswer: boolean | null;
  causeAnswer: DiagnoseTargetId | null;
  correctWrong: boolean;
  /** Accepted cause ids (Case 3 accepts more than one). */
  correctCauses: readonly DiagnoseTargetId[];
  onWrong: (value: boolean) => void;
  onCause: (id: DiagnoseTargetId) => void;
  /** When true, lock and show marks. */
  revealed?: boolean;
  multiCause?: boolean;
  causeAnswers?: readonly DiagnoseTargetId[];
  maxCauses?: number;
  /** Immediate feedback after Yes/No (case-specific when provided). */
  wrongFeedbackRight?: string;
  wrongFeedbackWrong?: string;
  /** Immediate feedback after a cause tap (single-cause). */
  causeFeedbackRight?: string;
  causeFeedbackWrong?: string;
};

const STAGE_TARGETS = DIAGNOSE_TARGETS.filter((t) => t.kind === "stage");
const SIDE_TARGETS = DIAGNOSE_TARGETS.filter((t) => t.kind === "side");

/**
 * Two diagnosis taps: is the answer actually wrong? / which part caused it?
 * Cause answers use a small copy of the machine (main row + side chips).
 */
export function Diagnose({
  wrongPrompt,
  causePrompt,
  wrongAnswer,
  causeAnswer,
  correctWrong,
  correctCauses,
  onWrong,
  onCause,
  revealed = false,
  multiCause = false,
  causeAnswers = [],
  maxCauses = 2,
  wrongFeedbackRight,
  wrongFeedbackWrong,
  causeFeedbackRight,
  causeFeedbackWrong,
}: Props) {
  const chrome = useLesson9Chrome();
  const wrongId = useId();
  const causeId = useId();
  const [hoverHint, setHoverHint] = useState<string | null>(null);
  const lockedWrong = revealed || wrongAnswer != null;
  const lockedCause = revealed || (!multiCause && causeAnswer != null);
  const showCause = revealed || wrongAnswer != null;
  const causeGraded = !multiCause && causeAnswer != null;
  const causeIsRight =
    causeAnswer != null && correctCauses.includes(causeAnswer);

  const stageLabel = (id: DiagnoseTargetId) => {
    if (id === "tools" || id === "parameters" || id === "training") {
      return chrome.spine.side[id];
    }
    return chrome.spine.nodes[id];
  };

  const stageHint = (id: DiagnoseTargetId) => chrome.spine.hints[id];

  const wrongFeedback =
    wrongAnswer == null
      ? null
      : wrongAnswer === correctWrong
        ? (wrongFeedbackRight ?? chrome.diagnose.wrongFeedbackRight)
        : (wrongFeedbackWrong ?? chrome.diagnose.wrongFeedbackWrong);

  const causeFeedback = !causeGraded
    ? null
    : causeIsRight
      ? (causeFeedbackRight ?? chrome.diagnose.causeFeedbackRight)
      : (causeFeedbackWrong ?? chrome.diagnose.causeFeedbackWrong);

  const renderTarget = (id: DiagnoseTargetId) => {
    const selected = multiCause
      ? causeAnswers.includes(id)
      : causeAnswer === id;
    const isCorrect = correctCauses.includes(id);
    const showCorrect =
      (revealed && isCorrect) || (causeGraded && isCorrect);
    const showWrong =
      (revealed && selected && !isCorrect) ||
      (causeGraded && selected && !isCorrect);
    const hint = stageHint(id);
    return (
      <button
        key={id}
        type="button"
        aria-pressed={selected}
        title={hint}
        aria-description={hint}
        disabled={
          multiCause
            ? revealed || (causeAnswers.length >= maxCauses && !selected)
            : lockedCause && !selected && !showCorrect
        }
        className={[
          "mi-diagnose-stage",
          selected ? "is-selected" : "",
          showCorrect ? "is-correct" : "",
          showWrong ? "is-wrong" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onMouseEnter={() => setHoverHint(hint)}
        onMouseLeave={() => setHoverHint(null)}
        onFocus={() => setHoverHint(hint)}
        onBlur={() => setHoverHint(null)}
        onClick={() => {
          if (revealed || lockedCause) return;
          onCause(id);
        }}
      >
        <span>{stageLabel(id)}</span>
        {showCorrect ? <span className="mi-mark">✓</span> : null}
        {showWrong ? <span className="mi-mark is-warn">✗</span> : null}
      </button>
    );
  };

  return (
    <div className="mi-diagnose">
      <div className="mi-choice">
        <p className="mi-choice-legend" id={wrongId}>
          {wrongPrompt}
        </p>
        <div className="mi-yesno" role="group" aria-labelledby={wrongId}>
          {[
            { id: "yes", value: true, label: chrome.diagnose.wrongYes },
            { id: "no", value: false, label: chrome.diagnose.wrongNo },
          ].map((opt) => {
            const selected = wrongAnswer === opt.value;
            const isCorrectOption = opt.value === correctWrong;
            const showMark = wrongAnswer != null && (selected || revealed);
            const showCorrect = showMark && isCorrectOption;
            const showWrong =
              selected && wrongAnswer != null && !isCorrectOption;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                disabled={lockedWrong && !selected && !showCorrect}
                className={[
                  "mi-yesno-btn",
                  selected ? "is-selected" : "",
                  showCorrect ? "is-correct" : "",
                  showWrong ? "is-wrong" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => {
                  if (lockedWrong) return;
                  onWrong(opt.value);
                }}
              >
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
        {wrongFeedback ? (
          <p
            className={[
              "mi-diagnose-feedback",
              wrongAnswer === correctWrong ? "is-right" : "is-wrong",
            ].join(" ")}
            role="status"
          >
            {wrongFeedback}
          </p>
        ) : null}
      </div>

      {showCause ? (
        <div className="mi-choice mt-6">
          <p className="mi-choice-legend" id={causeId}>
            {causePrompt}
          </p>
          <div
            className="mi-diagnose-machine"
            role="group"
            aria-labelledby={causeId}
          >
            <div className="mi-diagnose-main-row">
              {STAGE_TARGETS.map((target, i) => (
                <Fragment key={target.id}>
                  {renderTarget(target.id)}
                  {i < STAGE_TARGETS.length - 1 ? (
                    <span className="mi-diagnose-arrow" aria-hidden>
                      →
                    </span>
                  ) : null}
                </Fragment>
              ))}
            </div>
            <div className="mi-diagnose-side-row">
              {SIDE_TARGETS.map((target) => renderTarget(target.id))}
            </div>
            {hoverHint && !causeGraded ? (
              <p className="mi-diagnose-hint" role="status">
                {hoverHint}
              </p>
            ) : null}
          </div>
          {causeFeedback ? (
            <p
              className={[
                "mi-diagnose-feedback",
                causeIsRight ? "is-right" : "is-wrong",
              ].join(" ")}
              role="status"
            >
              {causeFeedback}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function scoreDiagnoseTaps(
  wrongAnswer: boolean | null,
  causeAnswer: DiagnoseTargetId | null,
  correctWrong: boolean,
  correctCauses: readonly DiagnoseTargetId[],
): number {
  let score = 0;
  if (wrongAnswer === correctWrong) score += 1;
  if (causeAnswer && correctCauses.includes(causeAnswer)) score += 1;
  return score;
}
