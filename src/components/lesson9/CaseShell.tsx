"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ComplaintCard } from "@/components/lesson9/ComplaintCard";
import { Diagnose, scoreDiagnoseTaps } from "@/components/lesson9/Diagnose";
import {
  ModelInspectionContinue,
  ModelInspectionFrame,
  ModelInspectionTitle,
} from "@/components/lesson9/ModelInspectionFrame";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import {
  CASE_ANSWERS,
  CASE_LIGHTS,
  COMPLAINT_TO_CASE,
  OPENING_COMPLAINT_IDS,
  type DiagnoseTargetId,
} from "@/lib/lesson9-data";

export type CaseNumber = 1 | 2 | 3 | 4 | 5 | 6;

const CASE_KEYS = {
  1: "case-1",
  2: "case-2",
  3: "case-3",
  4: "case-4",
  5: "case-5",
  6: "case-6",
} as const;

/** Small control labels shared by the case demos (not in the message files). */
export const CASE_UI = {
  on: "On",
  off: "Off",
  send: "Send",
  next: "Next →",
  pick: "Pick",
} as const;

type ShellProps = {
  n: CaseNumber;
  step: Lesson9StepProps;
  title: string;
  complaint: string;
  /** Optional AI reply to highlight inside the complaint quote. */
  complaintAi?: string;
  diagnoseWrong: string;
  diagnoseCause: string;
  interactiveTitle: string;
  /** Immediate Yes/No feedback (falls back to chrome copy). */
  wrongFeedbackRight?: string;
  wrongFeedbackWrong?: string;
  /** Immediate cause-tap feedback (falls back to chrome copy). */
  causeFeedbackRight?: string;
  causeFeedbackWrong?: string;
  /** CTA after cause feedback when stageBeats is on. */
  afterCauseCta?: string;
  /** Optional nudge shown after a specific cause tap. */
  causeFeedback?: Partial<Record<DiagnoseTargetId, string>>;
  /**
   * One composition per beat: after diagnosis, hide complaint/diagnose and
   * show only the current interactive (or reveal). Continue appears on reveal.
   */
  stageBeats?: boolean;
  /** True once the core interactive beats are finished. */
  interactiveDone: boolean;
  /** When false, hide/disable leave-step Continue during an in-reveal walkthrough. */
  continueReady?: boolean;
  /** Reveal owns its own CTAs (e.g. Case 1 two-screen flow). */
  revealOwnsContinue?: boolean;
  /** Hide the case title heading while the reveal is showing. */
  hideTitleOnReveal?: boolean;
  /** The <Reveal /> element, shown once interactiveDone. */
  reveal:
    | ReactNode
    | ((ctx: { cause: DiagnoseTargetId | null }) => ReactNode);
  /** Interactive phases. Rendered once the diagnosis taps are made. */
  children:
    | ReactNode
    | ((ctx: { cause: DiagnoseTargetId | null }) => ReactNode);
};

/**
 * Shared case flow: complaint → diagnose → interactive → reveal.
 * On reveal it lights the spine, reports the diagnosis score once, and opens
 * the gate.
 */
export function CaseShell({
  n,
  step,
  title,
  complaint,
  complaintAi,
  diagnoseWrong,
  diagnoseCause,
  interactiveTitle,
  wrongFeedbackRight,
  wrongFeedbackWrong,
  causeFeedbackRight,
  causeFeedbackWrong,
  afterCauseCta,
  causeFeedback,
  stageBeats = false,
  interactiveDone,
  continueReady = true,
  revealOwnsContinue = false,
  hideTitleOnReveal = false,
  reveal,
  children,
}: ShellProps) {
  const {
    onContinue,
    gateOpen,
    onGate,
    onSpineReach,
    pickedComplaints,
    onDiagnosisScore,
  } = step;
  const answer = CASE_ANSWERS[n - 1];
  const [wrong, setWrong] = useState<boolean | null>(null);
  const [cause, setCause] = useState<DiagnoseTargetId | null>(null);
  const [setupDone, setSetupDone] = useState(false);
  // Returning to an already-completed case: show the reveal straight away.
  const [reopened] = useState(gateOpen);
  const diagnosed = wrong != null && cause != null;
  const interactiveUnlocked = stageBeats ? setupDone : diagnosed;
  const revealed = reopened || interactiveDone;
  const firedRef = useRef(reopened);

  useEffect(() => {
    if (!revealed || firedRef.current) return;
    firedRef.current = true;
    onSpineReach?.(CASE_LIGHTS[CASE_KEYS[n]].index);
    onDiagnosisScore?.(
      scoreDiagnoseTaps(wrong, cause, answer.actuallyWrong, answer.causes),
    );
    onGate();
  }, [
    revealed,
    n,
    wrong,
    cause,
    answer,
    onSpineReach,
    onDiagnosisScore,
    onGate,
  ]);

  const hadThis = OPENING_COMPLAINT_IDS.some(
    (id) => COMPLAINT_TO_CASE[id] === n && pickedComplaints?.has(id),
  );
  const nudge = cause ? causeFeedback?.[cause] : undefined;
  const causeCta = afterCauseCta ?? CASE_UI.next;

  const showSetup = stageBeats ? !setupDone && !reopened : true;
  const showInteractive = stageBeats
    ? interactiveUnlocked && !revealed
    : diagnosed || reopened;
  const showReveal = revealed;
  const showContinue = (
    stageBeats ? revealed : diagnosed || reopened
  ) && (reopened || continueReady);

  const showTitle = !(hideTitleOnReveal && showReveal);
  const stageKey = showSetup
    ? "setup"
    : showInteractive
      ? "interactive"
      : "reveal";
  const stageRef = useRef<HTMLDivElement>(null);
  const stageSeen = useRef(stageKey);

  useEffect(() => {
    if (stageSeen.current === stageKey) return;
    stageSeen.current = stageKey;
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [stageKey]);

  const stageBody = (
    <>
      {showSetup ? (
        <>
          <ComplaintCard
            complaint={complaint}
            aiAnswer={complaintAi}
            hadThis={hadThis}
          />
          <section className="mt-6">
            <Diagnose
              wrongPrompt={diagnoseWrong}
              causePrompt={diagnoseCause}
              wrongAnswer={wrong}
              causeAnswer={cause}
              correctWrong={answer.actuallyWrong}
              correctCauses={answer.causes}
              onWrong={setWrong}
              onCause={setCause}
              revealed={revealed}
              wrongFeedbackRight={wrongFeedbackRight}
              wrongFeedbackWrong={wrongFeedbackWrong}
              causeFeedbackRight={causeFeedbackRight}
              causeFeedbackWrong={causeFeedbackWrong}
            />
            {nudge ? <p className="mi-feedback is-warn">{nudge}</p> : null}
            {stageBeats && diagnosed ? (
              <div className="mi-continue mt-6">
                <button
                  type="button"
                  className="mi-btn"
                  onClick={() => setSetupDone(true)}
                >
                  {causeCta}
                </button>
              </div>
            ) : null}
          </section>
        </>
      ) : null}

      {showInteractive ? (
        <section className="mt-2" aria-live="polite">
          {!stageBeats ? (
            <p className="mi-eyebrow">{interactiveTitle}</p>
          ) : null}
          {typeof children === "function" ? children({ cause }) : children}
        </section>
      ) : null}

      {showReveal ? (
        <div className={stageBeats ? "mi-reveal-stage" : "mt-2"}>
          {typeof reveal === "function" ? reveal({ cause }) : reveal}
          {showContinue && !revealOwnsContinue ? (
            <div className="mi-reveal-cta">
              <ModelInspectionContinue
                onClick={onContinue}
                disabled={!gateOpen}
                className="mt-0"
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {showContinue && !showReveal && !revealOwnsContinue ? (
        <ModelInspectionContinue
          onClick={onContinue}
          disabled={!gateOpen}
        />
      ) : null}
    </>
  );

  return (
    <ModelInspectionFrame className={stageBeats ? "mi-case-stable" : undefined}>
      {stageBeats ? (
        <header className="mi-case-anchor">
          <p className="mi-case-anchor-kicker">Case {n}</p>
          <h2 className="mi-case-anchor-title">{title}</h2>
        </header>
      ) : showTitle ? (
        <div
          className={
            stageBeats && showReveal ? "mi-reveal-heading" : undefined
          }
        >
          <ModelInspectionTitle>{title}</ModelInspectionTitle>
        </div>
      ) : null}

      {stageBeats ? (
        <div
          ref={stageRef}
          key={stageKey}
          className="mi-stage-slot"
          aria-live="polite"
        >
          {stageBody}
        </div>
      ) : (
        stageBody
      )}
    </ModelInspectionFrame>
  );
}

/** A titled phase block inside the interactive section. */
export function Phase({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className={title ? "mi-panel mt-4" : "mt-2"}>
      {title ? <p className="mi-label">{title}</p> : null}
      {children}
    </div>
  );
}

/** On/off switch built from a real button (aria-pressed + text state). */
export function Toggle({
  label,
  pressed,
  onChange,
  disabled = false,
}: {
  label: string;
  pressed: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="mi-btn-secondary"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={() => onChange(!pressed)}
    >
      {label}: {pressed ? CASE_UI.on : CASE_UI.off}
    </button>
  );
}

/** Text + dots similarity readout (never colour alone). */
export function SimilarityDots({
  similarity,
  label,
}: {
  similarity: number;
  label: string;
}) {
  const filled = Math.round(similarity * 5);
  const pct = Math.round(similarity * 100);
  return (
    <span className="mi-mono" aria-label={`${label}: ${pct}%`}>
      <span aria-hidden>
        {"●".repeat(filled)}
        {"○".repeat(5 - filled)}
      </span>{" "}
      {pct}%
    </span>
  );
}
