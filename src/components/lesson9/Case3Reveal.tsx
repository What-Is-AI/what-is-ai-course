"use client";

import { useEffect, useState } from "react";
import { SimilarityDots } from "@/components/lesson9/CaseShell";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import { ProbabilityList } from "@/components/lesson9/ProbabilityList";
import {
  EXCUSE_PROBS_ORIGINAL,
  EXCUSE_PROBS_PLAIN,
  GENERIC_REPLIES,
} from "@/lib/lesson9-data";
import { useLesson9Chrome, useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  similarity: "Similarity to the first reply",
  plain: "Plain request",
  original: "With “more original”",
  whatToDoLabel: "What to do",
  whatToDoCta: "What can I do about it? →",
  nextCaseCta: "Next case →",
} as const;

type Props = {
  reducedMotion: boolean;
  gateOpen: boolean;
  /** Skip to Screen B when reopening a finished case. */
  startOnActions?: boolean;
  onContinue: () => void;
};

/**
 * Case 3 reveal: Screen A (why / one framed picture) → Screen B (what to do).
 * Outer shell stays put; only the stage body swaps.
 */
export function Case3Reveal({
  reducedMotion,
  gateOpen,
  startOnActions = false,
  onContinue,
}: Props) {
  const copy = useLesson9StepCopy().case3.reveal;
  const chrome = useLesson9Chrome();
  const [screen, setScreen] = useState<"why" | "do">(
    startOnActions ? "do" : "why",
  );
  const sampleReplies = GENERIC_REPLIES.filter((r) => r.source === "same").slice(
    0,
    3,
  );

  useEffect(() => {
    if (reducedMotion || startOnActions || screen !== "why") return;
    const root = document.querySelector(".mi-generic-picture.is-animating");
    if (!root) return;
    const id = window.setTimeout(() => {
      root.classList.add("is-settled");
      root.classList.remove("is-animating");
    }, 900);
    return () => window.clearTimeout(id);
  }, [reducedMotion, startOnActions, screen]);

  return (
    <div className="mi-reveal mi-reveal-case3" role="region">
      <div key={screen} className="mi-stage-beat">
        {screen === "do" ? (
          <div className="mi-reveal-case3-do">
            <h3 className="mi-reveal-headline">{UI.whatToDoLabel}</h3>

            <ul className="mi-tip-list">
              <li>
                <span className="mi-tip-icon" aria-hidden>
                  ✍️
                </span>
                <span>{copy.whatToDo}</span>
              </li>
            </ul>

            <p className="mi-hint mt-4">{copy.acrossApps}</p>
            <p className="mi-tag mt-3">
              {chrome.spine.side.parameters}: {copy.parametersGlow}
            </p>
            <p className="mi-note mt-4">{copy.bridge}</p>

            <div className="mi-continue mt-6">
              <button
                type="button"
                className="mi-btn"
                onClick={onContinue}
                disabled={!gateOpen}
              >
                {UI.nextCaseCta}
              </button>
            </div>
          </div>
        ) : (
          <div className="mi-reveal-case3-why">
            <div className="mi-reveal-lede">
              <h3 className="mi-reveal-headline">{copy.keyLine}</h3>
              <aside className="mi-verdict-note" role="note">
                <p className="mi-verdict-line">
                  <span aria-hidden>✓</span> {copy.label}
                </p>
              </aside>
            </div>

            <div
              className={[
                "mi-generic-picture",
                reducedMotion || startOnActions
                  ? "is-settled is-static"
                  : "is-animating",
              ].join(" ")}
              role="img"
              aria-label={copy.diagnosis}
            >
              <div className="mi-generic-odds" aria-hidden="true">
                <div className="mi-generic-odds-col">
                  <p className="mi-cut-frame-label">{UI.plain}</p>
                  <ProbabilityList set={EXCUSE_PROBS_PLAIN} />
                </div>
                <div className="mi-generic-odds-col">
                  <p className="mi-cut-frame-label">{UI.original}</p>
                  <ProbabilityList set={EXCUSE_PROBS_ORIGINAL} />
                </div>
              </div>

              <p className="mi-cut-arrow" aria-hidden="true">
                ↓
              </p>

              <div className="mi-generic-frame">
                <ul className="mi-generic-replies" aria-hidden="true">
                  {sampleReplies.map((r) => (
                    <li key={r.id}>
                      <p className="mi-reply">{r.text}</p>
                      <p className="mi-hint">
                        {UI.similarity}:{" "}
                        <SimilarityDots
                          similarity={r.similarity}
                          label={UI.similarity}
                        />
                      </p>
                    </li>
                  ))}
                </ul>
                <HonestyChip kind="example" className="mi-honesty-aside" />
              </div>

              <p className="mi-generic-diagnosis">{copy.diagnosis}</p>
            </div>

            <div className="mi-continue mi-cut-cta">
              <button
                type="button"
                className="mi-btn"
                onClick={() => setScreen("do")}
              >
                {UI.whatToDoCta}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
