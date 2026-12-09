"use client";

import { useEffect, useId, useState } from "react";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import { STRAWBERRY_TOKENS } from "@/lib/lesson9-data";
import { useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  numbers: "What the model receives",
  saidTwo: "2",
  whatToDoLabel: "What to do",
  whatToDoCta: "What can I do about it? →",
  nextCaseCta: "Next case →",
  deeperTitle: "Written steps",
} as const;

function ExpandLine({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className={`mi-reveal-expand ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="mi-reveal-expand-btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden>{open ? "▾" : "▸"}</span> {title}
      </button>
      <div id={panelId} hidden={!open} className="mi-reveal-expand-body">
        <p className="mi-line">{body}</p>
      </div>
    </div>
  );
}

type Props = {
  reducedMotion: boolean;
  gateOpen: boolean;
  /** Skip to Screen B when reopening a finished case. */
  startOnActions?: boolean;
  onContinue: () => void;
};

/**
 * Case 2 reveal: Screen A (why / one framed picture) → Screen B (what to do).
 * Outer shell stays put; only the stage body swaps.
 */
export function Case2Reveal({
  reducedMotion,
  gateOpen,
  startOnActions = false,
  onContinue,
}: Props) {
  const copy = useLesson9StepCopy().case2.reveal;
  const [screen, setScreen] = useState<"why" | "do">(
    startOnActions ? "do" : "why",
  );

  useEffect(() => {
    if (reducedMotion || startOnActions || screen !== "why") return;
    const root = document.querySelector(".mi-berry-picture.is-animating");
    if (!root) return;
    const id = window.setTimeout(() => {
      root.classList.add("is-settled");
      root.classList.remove("is-animating");
    }, 900);
    return () => window.clearTimeout(id);
  }, [reducedMotion, startOnActions, screen]);

  return (
    <div className="mi-reveal mi-reveal-case2" role="region">
      <div key={screen} className="mi-stage-beat">
        {screen === "do" ? (
          <div className="mi-reveal-case2-do">
            <h3 className="mi-reveal-headline">{UI.whatToDoLabel}</h3>

            <ul className="mi-tip-list">
              <li>
                <span className="mi-tip-icon" aria-hidden>
                  🧮
                </span>
                <span>{copy.whatToDo}</span>
              </li>
            </ul>

            <p className="mi-note mt-4">{copy.sameRoot}</p>

            <div className="mi-reveal-extras">
              <ExpandLine title={UI.deeperTitle} body={copy.goDeeper} />
            </div>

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
          <div className="mi-reveal-case2-why">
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
                "mi-berry-picture",
                reducedMotion || startOnActions
                  ? "is-settled is-static"
                  : "is-animating",
              ].join(" ")}
              role="img"
              aria-label={copy.diagnosis}
            >
              <div className="mi-berry-chunks" aria-hidden="true">
                {STRAWBERRY_TOKENS.map((t) => (
                  <span key={t.id} className="mi-berry-chunk">
                    {t.text}
                  </span>
                ))}
              </div>

              <p className="mi-cut-arrow" aria-hidden="true">
                ↓
              </p>

              <div className="mi-berry-frame">
                <p className="mi-cut-frame-label">{UI.numbers}</p>
                <ul className="mi-berry-ids" aria-hidden="true">
                  {STRAWBERRY_TOKENS.map((t) => (
                    <li key={t.id} className="mi-mono">
                      {t.tokenId}
                    </li>
                  ))}
                </ul>
                <HonestyChip kind="exampleTokens" className="mi-honesty-aside" />
              </div>

              <p className="mi-cut-arrow" aria-hidden="true">
                ↓
              </p>

              <p className="mi-berry-answer">
                <span className="mi-berry-answer-wrong" aria-hidden>
                  {UI.saidTwo}
                </span>
                <span className="mi-berry-answer-note">{copy.diagnosis}</span>
              </p>
            </div>

            <p className="mi-note mt-5">{copy.bridge}</p>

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
