"use client";

import { useEffect, useState } from "react";
import { useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  caseLabel: "Case 5 · It made something up, then kept defending it",
  badge: "Actually wrong: made worse by how it works",
  forcedHeader: 'With "No" forced at the start',
  aloneHeader: "Asked on its own",
  forcedQuestion: "Is 10733 prime?",
  forcedAnswerBefore: "No. It can be divided by 3: ",
  forcedAnswerMath: "3 × 3577 = 10733.",
  warnTag: "actually 10731",
  correctTag: "correct",
  contradicts: "Contradicts itself",
  q: "Q:",
  a: "A:",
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
 * Case 5 reveal: Screen A (why / contradiction pair) → Screen B (what to do).
 * Outer shell stays put; only the stage body swaps.
 */
export function Case5Reveal({
  reducedMotion,
  gateOpen,
  startOnActions = false,
  onContinue,
}: Props) {
  const copy = useLesson9StepCopy().case5;
  const reveal = copy.reveal;
  const b = copy.phases.b;
  const [screen, setScreen] = useState<"why" | "do">(
    startOnActions ? "do" : "why",
  );

  useEffect(() => {
    if (reducedMotion || startOnActions || screen !== "why") return;
    const root = document.querySelector(".mi-wrong-picture.is-animating");
    if (!root) return;
    const id = window.setTimeout(() => {
      root.classList.add("is-settled");
      root.classList.remove("is-animating");
    }, 900);
    return () => window.clearTimeout(id);
  }, [reducedMotion, startOnActions, screen]);

  return (
    <div className="mi-reveal mi-reveal-case5" role="region">
      <div key={screen} className="mi-stage-beat">
        {screen === "do" ? (
          <div className="mi-reveal-case5-do">
            <h3 className="mi-reveal-headline">{UI.whatToDoLabel}</h3>

            <ul className="mi-tip-list">
              <li>
                <span className="mi-tip-icon" aria-hidden>
                  ✅
                </span>
                <span>{reveal.whatToDo}</span>
              </li>
            </ul>

            <p className="mi-hint mt-4">{reveal.oppositeComplaint}</p>
            <p className="mi-note mt-3">{reveal.whyGuesses}</p>
            <p className="mi-note mt-3">{reveal.bridge}</p>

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
          <div className="mi-reveal-case5-why">
            <div className="mi-reveal-kicker">
              <p className="mi-case-label">{UI.caseLabel}</p>
              <p className="mi-reveal-badge is-warn" role="status">
                <span aria-hidden>⚠</span> {UI.badge}
              </p>
            </div>

            <h3 className="mi-reveal-headline">{reveal.keyLine}</h3>

            <div
              className={[
                "mi-wrong-picture",
                reducedMotion || startOnActions
                  ? "is-settled is-static"
                  : "is-animating",
              ].join(" ")}
              role="group"
              aria-label={`${UI.contradicts}. ${b.explain}`}
            >
              <div className="mi-wrong-compare">
                <article className="mi-wrong-card is-forced">
                  <h4 className="mi-wrong-card-title">{UI.forcedHeader}</h4>
                  <p className="mi-wrong-q">
                    <span className="mi-wrong-qa">{UI.q}</span>{" "}
                    {UI.forcedQuestion}
                  </p>
                  <p className="mi-wrong-a">
                    <span className="mi-wrong-qa">{UI.a}</span>{" "}
                    {UI.forcedAnswerBefore}
                    <span className="mi-wrong-math">
                      {UI.forcedAnswerMath}
                      <span className="mi-wrong-tag is-warn">
                        <span aria-hidden>⚠</span> {UI.warnTag}
                      </span>
                    </span>
                  </p>
                </article>

                <p className="mi-wrong-link" aria-hidden="true">
                  <span className="mi-wrong-link-line" />
                  <span className="mi-wrong-link-label">{UI.contradicts}</span>
                  <span className="mi-wrong-link-line" />
                </p>
                <p className="mi-sr-only">{UI.contradicts}</p>

                <article className="mi-wrong-card is-alone">
                  <h4 className="mi-wrong-card-title">{UI.aloneHeader}</h4>
                  <p className="mi-wrong-q">
                    <span className="mi-wrong-qa">{UI.q}</span>{" "}
                    {b.freshQuestion}
                  </p>
                  <p className="mi-wrong-a">
                    <span className="mi-wrong-qa">{UI.a}</span>{" "}
                    <span className="mi-wrong-ok">
                      {b.freshAnswer}
                      <span className="mi-wrong-tag is-ok">
                        <span aria-hidden>✓</span> {UI.correctTag}
                      </span>
                    </span>
                  </p>
                </article>
              </div>

              <p className="mi-wrong-explain">{b.explain}</p>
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
