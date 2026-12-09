"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ComplaintCard } from "@/components/lesson9/ComplaintCard";
import { Diagnose } from "@/components/lesson9/Diagnose";
import {
  ModelInspectionContinue,
  ModelInspectionFrame,
} from "@/components/lesson9/ModelInspectionFrame";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import {
  COLD_CASE_BEST_FIX,
  COLD_CASE_CAUSES,
  COLD_CASE_FIX_IDS,
  type ColdCaseFixId,
  type DiagnoseTargetId,
} from "@/lib/lesson9-data";
import {
  useLesson9Chrome,
  useLesson9StepCopy,
} from "@/lib/useLesson9Copy";

const UI = {
  kicker: "Cold case",
  badge: "Actually wrong",
  diagnosis: "Your diagnosis",
  actuallyWrong: "Actually wrong?",
  whichParts: "Which parts?",
  bestFix: "Best fix",
  youChose: "You chose",
  itWas: "It was",
  yes: "Yes",
  no: "No",
  scoreOf: (right: number, total: number) => `${right} of ${total} right`,
  seeTrace: "See the expert trace",
} as const;

type CheckRow = {
  id: string;
  right: boolean;
  summary: ReactNode;
  detail?: ReactNode;
};

export function ColdCase({
  onContinue,
  gateOpen,
  onGate,
}: Lesson9StepProps) {
  const copy = useLesson9StepCopy().coldCase;
  const chrome = useLesson9Chrome();
  const [wrong, setWrong] = useState<boolean | null>(null);
  const [causes, setCauses] = useState<DiagnoseTargetId[]>([]);
  const [fix, setFix] = useState<ColdCaseFixId | null>(null);
  const [committed, setCommitted] = useState(false);

  const ready = wrong != null && causes.length > 0 && fix != null;

  useEffect(() => {
    if (committed && !gateOpen) onGate();
  }, [committed, gateOpen, onGate]);

  const toggleCause = (id: DiagnoseTargetId) => {
    setCauses((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return prev;
      return [...prev, id];
    });
  };

  const stageName = (id: DiagnoseTargetId) =>
    chrome.spine.nodes[id as keyof typeof chrome.spine.nodes] ??
    chrome.spine.side[id as keyof typeof chrome.spine.side] ??
    id;

  const wrongRight = wrong === true;
  const causesRight =
    causes.length === COLD_CASE_CAUSES.length &&
    COLD_CASE_CAUSES.every((id) => causes.includes(id));
  const fixRight = fix === COLD_CASE_BEST_FIX;
  const score =
    Number(wrongRight) + Number(causesRight) + Number(fixRight);

  const partsDetail = (
    <ul className="mi-cold-parts">
      <li>
        <span className="mi-cold-part-chip">
          {copy.trace.input.label.replace(/:$/, "")}
        </span>
        <span>{copy.trace.input.text}</span>
      </li>
      <li>
        <span className="mi-cold-part-chip">
          {copy.trace.addRepeat.label.replace(/:$/, "")}
        </span>
        <span>{copy.trace.addRepeat.text}</span>
      </li>
    </ul>
  );

  const chosenParts =
    causes.length > 0 ? causes.map(stageName).join(", ") : "—";

  const rows: CheckRow[] = [
    {
      id: "wrong",
      right: wrongRight,
      summary: wrongRight ? (
        <>
          {UI.actuallyWrong} {UI.yes}
        </>
      ) : (
        <>
          {UI.actuallyWrong} {wrong ? UI.yes : UI.no}. {UI.itWas}: {UI.yes}
        </>
      ),
    },
    {
      id: "fix",
      right: fixRight,
      summary: fixRight ? (
        <>
          {UI.bestFix}: {copy.trace.fix}
        </>
      ) : (
        <>
          {UI.bestFix}: {UI.youChose}{" "}
          {fix ? copy.q3.options[fix] : "—"}. {UI.itWas}: {copy.trace.fix}
        </>
      ),
    },
    {
      id: "parts",
      right: causesRight,
      summary: causesRight ? (
        <>{UI.whichParts}</>
      ) : (
        <>
          {UI.whichParts} {UI.youChose} {chosenParts}. {UI.itWas}:
        </>
      ),
      detail: partsDetail,
    },
  ];

  const ordered = [...rows].sort((a, b) => Number(b.right) - Number(a.right));

  return (
    <ModelInspectionFrame className={committed ? "mi-case-stable" : undefined}>
      {!committed ? (
        <>
          <div className="mi-reveal-kicker">
            <p className="mi-case-label">{UI.kicker}</p>
          </div>
          <h2 className="mi-reveal-headline">{copy.title}</h2>
          <ComplaintCard complaint={copy.complaint} />

          <div className="mt-6">
            <Diagnose
              wrongPrompt={copy.q1}
              causePrompt={copy.q2}
              wrongAnswer={wrong}
              causeAnswer={null}
              correctWrong={true}
              correctCauses={COLD_CASE_CAUSES}
              onWrong={setWrong}
              onCause={toggleCause}
              multiCause
              causeAnswers={causes}
              maxCauses={2}
            />
          </div>
          <div className="mt-6">
            <ChoiceGroup
              legend={copy.q3.prompt}
              options={COLD_CASE_FIX_IDS.map((id) => ({
                id,
                label: copy.q3.options[id],
              }))}
              value={fix}
              onChange={(id) => setFix(id as ColdCaseFixId)}
              lockOnAnswer={false}
            />
          </div>
          <div className="mi-continue mt-8">
            <button
              type="button"
              className="mi-btn"
              disabled={!ready}
              onClick={() => setCommitted(true)}
            >
              {UI.seeTrace}
            </button>
          </div>
        </>
      ) : (
        <div className="mi-cold-reveal" role="region">
          <div className="mi-reveal-kicker">
            <p className="mi-case-label">
              {UI.kicker} · {copy.title}
            </p>
            <p className="mi-reveal-badge is-warn" role="status">
              <span aria-hidden>⚠</span> {UI.badge}
            </p>
          </div>

          <p className="mi-cold-quote">{copy.complaint}</p>

          <section className="mi-cold-card mt-5" aria-label={UI.diagnosis}>
            <h3 className="mi-cold-card-title">
              {UI.diagnosis} · {UI.scoreOf(score, 3)}
            </h3>
            <ul className="mi-cold-check">
              {ordered.map((row) => (
                <li
                  key={row.id}
                  className={[
                    "mi-cold-check-row",
                    row.right ? "is-right" : "is-wrong",
                    row.detail ? "has-detail" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className="mi-cold-mark" aria-hidden>
                    {row.right ? "✓" : "✗"}
                  </span>
                  <div className="mi-cold-check-body">
                    <p className="mi-cold-check-summary">{row.summary}</p>
                    {row.detail ? row.detail : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <ModelInspectionContinue
            onClick={onContinue}
            disabled={!gateOpen}
          />
        </div>
      )}
    </ModelInspectionFrame>
  );
}
