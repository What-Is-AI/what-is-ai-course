"use client";

import { useEffect, useMemo, useState } from "react";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import {
  ModelInspectionContinue,
  ModelInspectionFrame,
  ModelInspectionTitle,
} from "@/components/lesson9/ModelInspectionFrame";
import {
  OrderingTask,
  type OrderResult,
} from "@/components/lesson9/OrderingTask";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import { interpolate } from "@/i18n/translate";
import {
  CHALLENGE_TOTAL,
  type ChallengeMcQuestion,
  type ChallengeOrderQuestion,
} from "@/lib/lesson9-data";
import {
  useLesson9Chrome,
  useLesson9LocaleData,
  useLesson9StepCopy,
} from "@/lib/useLesson9Copy";

export function Challenge({
  onContinue,
  gateOpen,
  onGate,
}: Lesson9StepProps) {
  const copy = useLesson9StepCopy().challenge;
  const chrome = useLesson9Chrome();
  const { challengeQuestions } = useLesson9LocaleData();
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);
  const [mcValue, setMcValue] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const question = challengeQuestions[index];
  const totalQs = challengeQuestions.length;

  useEffect(() => {
    if (done && !gateOpen) onGate();
  }, [done, gateOpen, onGate]);

  const letters = useMemo(() => ["A", "B", "C", "D"], []);

  const advance = (gained: number) => {
    setScore((s) => s + gained);
    setAnswered(false);
    setOrderResult(null);
    setMcValue(null);
    if (index >= totalQs - 1) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (done) {
    return (
      <ModelInspectionFrame>
        <ModelInspectionTitle>{copy.title}</ModelInspectionTitle>
        <p className="mi-pivot">
          {interpolate(chrome.challenge.scoreFinal, {
            score,
            total: CHALLENGE_TOTAL,
          })}
        </p>
        <ModelInspectionContinue
          onClick={onContinue}
          disabled={!gateOpen}
        />
      </ModelInspectionFrame>
    );
  }

  return (
    <ModelInspectionFrame>
      <ModelInspectionTitle>{copy.title}</ModelInspectionTitle>
      <p className="mi-hint mb-4">
        {interpolate(chrome.challenge.progress, {
          n: index + 1,
          total: totalQs,
        })}
      </p>

      {question.kind === "order" ? (
        <OrderBlock
          q={question}
          checkLabel={chrome.challenge.checkOrder}
          result={orderResult}
          onCheck={(r) => {
            setOrderResult(r);
            setAnswered(true);
          }}
        />
      ) : (
        <McBlock
          q={question}
          letters={letters}
          value={mcValue}
          onChange={(id) => {
            setMcValue(id);
            setAnswered(true);
          }}
        />
      )}

      {answered ? (
        <>
          <p className="mi-line mt-4" role="status">
            {question.kind === "order"
              ? orderResult?.correct
                ? question.correctFeedback
                : question.notQuiteFeedback
              : mcValue &&
                  question.options.find((o) => o.id === mcValue)?.correct
                ? question.correctFeedback
                : question.notQuiteFeedback}
          </p>
          <div className="mi-continue mt-6">
            <button
              type="button"
              className="mi-btn"
              onClick={() => {
                const gained =
                  question.kind === "order"
                    ? orderResult?.correct
                      ? 1
                      : 0
                    : question.options.find((o) => o.id === mcValue)?.correct
                      ? 1
                      : 0;
                advance(gained);
              }}
            >
              {index >= totalQs - 1
                ? "See score"
                : chrome.challenge.next}
            </button>
          </div>
        </>
      ) : null}
    </ModelInspectionFrame>
  );
}

function OrderBlock({
  q,
  checkLabel,
  result,
  onCheck,
}: {
  q: ChallengeOrderQuestion;
  checkLabel: string;
  result: OrderResult | null;
  onCheck: (r: OrderResult) => void;
}) {
  return (
    <OrderingTask
      items={q.cards}
      correctOrder={q.correctOrder}
      initialOrder={q.initialOrder}
      legend={q.prompt}
      checkLabel={checkLabel}
      onCheck={onCheck}
      locked={result != null}
      misplacedId={
        result && !result.correct && result.firstWrongIndex >= 0
          ? result.order[result.firstWrongIndex]
          : null
      }
    />
  );
}

function McBlock({
  q,
  letters,
  value,
  onChange,
}: {
  q: ChallengeMcQuestion;
  letters: string[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  const byId = Object.fromEntries(q.options.map((o) => [o.id, o]));
  const correctId = q.options.find((o) => o.correct)?.id;
  const options = q.displayOrder.map((id, i) => ({
    id,
    label: `${letters[i]}. ${byId[id]?.label ?? id}`,
  }));
  return (
    <ChoiceGroup
      legend={q.prompt}
      options={options}
      value={value}
      onChange={onChange}
      correctId={correctId}
    />
  );
}
