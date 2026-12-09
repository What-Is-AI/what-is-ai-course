"use client";

import { useId } from "react";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

export type ChoiceOption = { id: string; label: string };

type Props = {
  legend: string;
  options: readonly ChoiceOption[];
  value: string | null;
  onChange: (id: string) => void;
  /** When set, the correct option is marked once an answer is chosen. */
  correctId?: string;
  /** Per-option feedback shown after the learner commits. */
  feedbackById?: Partial<Record<string, string>>;
  /** Lock after the first answer. */
  lockOnAnswer?: boolean;
  disabled?: boolean;
};

/**
 * Prediction / multiple-choice group built from real buttons
 * (aria-pressed), so Tab + Space/Enter works everywhere.
 * States are always shown in text as well as colour.
 */
export function ChoiceGroup({
  legend,
  options,
  value,
  onChange,
  correctId,
  feedbackById,
  lockOnAnswer = true,
  disabled = false,
}: Props) {
  const chrome = useLesson9Chrome();
  const legendId = useId();
  const answered = value != null;
  const locked = disabled || (lockOnAnswer && answered);
  const feedback =
    value && feedbackById ? feedbackById[value] ?? null : null;
  const feedbackRight = value != null && value === correctId;

  return (
    <div className="mi-choice">
      <p className="mi-choice-legend" id={legendId}>
        {legend}
      </p>
      <div className="mi-choice-stack" role="group" aria-labelledby={legendId}>
        {options.map((opt) => {
          const selected = value === opt.id;
          const isCorrect = correctId != null && opt.id === correctId;
          const showCorrect = answered && isCorrect;
          const showWrong = answered && selected && correctId != null && !isCorrect;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={selected}
              disabled={locked && !selected && !showCorrect}
              aria-disabled={locked || undefined}
              className={[
                "mi-choice-btn",
                selected ? "is-selected" : "",
                showCorrect ? "is-correct" : "",
                showWrong ? "is-wrong" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                if (locked) return;
                onChange(opt.id);
              }}
            >
              <span>{opt.label}</span>
              {showCorrect ? (
                <span className="mi-mark">✓ {chrome.shared.correctMark}</span>
              ) : null}
              {showWrong ? (
                <span className="mi-mark is-warn">✗ {chrome.shared.wrongMark}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      {feedback ? (
        <p
          className={[
            "mi-diagnose-feedback",
            feedbackRight ? "is-right" : "is-wrong",
          ].join(" ")}
          role="status"
        >
          {feedback}
        </p>
      ) : null}
    </div>
  );
}
