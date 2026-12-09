"use client";

import { useEffect, useId, useState } from "react";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import { ProbabilityList } from "@/components/lesson9/ProbabilityList";
import { ReplyChunks } from "@/components/lesson9/StreamedReply";
import {
  EXCUSE_PROBS_RUN,
  REGEN_REPLY_A,
  REGEN_REPLY_B,
  REGEN_SPLIT_INDEX,
} from "@/lib/lesson9-data";
import { useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  firstDifference: "First difference",
  deeperTitle: "Temperature",
  whatToDoLabel: "What to do",
  whatToDoCta: "What can I do about it? →",
  nextCaseCta: "Next case →",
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
 * Case 4 reveal: Screen A (why / one framed picture) → Screen B (what to do).
 * Outer shell stays put; only the stage body swaps.
 */
export function Case4Reveal({
  reducedMotion,
  gateOpen,
  startOnActions = false,
  onContinue,
}: Props) {
  const copy = useLesson9StepCopy().case4;
  const reveal = copy.reveal;
  const cols = copy.phases.a.columns;
  const [screen, setScreen] = useState<"why" | "do">(
    startOnActions ? "do" : "why",
  );

  useEffect(() => {
    if (reducedMotion || startOnActions || screen !== "why") return;
    const root = document.querySelector(".mi-regen-picture.is-animating");
    if (!root) return;
    const id = window.setTimeout(() => {
      root.classList.add("is-settled");
      root.classList.remove("is-animating");
    }, 900);
    return () => window.clearTimeout(id);
  }, [reducedMotion, startOnActions, screen]);

  return (
    <div className="mi-reveal mi-reveal-case4" role="region">
      <div key={screen} className="mi-stage-beat">
        {screen === "do" ? (
          <div className="mi-reveal-case4-do">
            <h3 className="mi-reveal-headline">{UI.whatToDoLabel}</h3>

            <ul className="mi-tip-list">
              <li>
                <span className="mi-tip-icon" aria-hidden>
                  🎯
                </span>
                <span>{reveal.whatToDo}</span>
              </li>
            </ul>

            <p className="mi-hint mt-4">{reveal.oneMoreSource}</p>
            <p className="mi-note mt-3">{reveal.lookingAhead}</p>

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
          <div className="mi-reveal-case4-why">
            <div className="mi-reveal-lede">
              <h3 className="mi-reveal-headline">{reveal.keyLine}</h3>
              <aside className="mi-verdict-note" role="note">
                <p className="mi-verdict-line">
                  <span aria-hidden>✓</span> {reveal.label}
                </p>
              </aside>
            </div>

            <div
              className={[
                "mi-regen-picture",
                reducedMotion || startOnActions
                  ? "is-settled is-static"
                  : "is-animating",
              ].join(" ")}
              role="img"
              aria-label={reveal.diagnosis}
            >
              <div className="mi-regen-runs" aria-hidden="true">
                <div className="mi-regen-run-card">
                  <p className="mi-cut-frame-label">{cols.run1}</p>
                  <ReplyChunks
                    chunks={REGEN_REPLY_A}
                    markIndex={REGEN_SPLIT_INDEX}
                    markLabel={UI.firstDifference}
                  />
                  <ProbabilityList
                    set={EXCUSE_PROBS_RUN}
                    selectedToken="train"
                  />
                </div>
                <div className="mi-regen-run-card">
                  <p className="mi-cut-frame-label">{cols.run2}</p>
                  <ReplyChunks
                    chunks={REGEN_REPLY_B}
                    markIndex={REGEN_SPLIT_INDEX}
                    markLabel={UI.firstDifference}
                  />
                  <ProbabilityList
                    set={EXCUSE_PROBS_RUN}
                    selectedToken="alarm"
                  />
                </div>
              </div>

              <p className="mi-cut-arrow" aria-hidden="true">
                ↓
              </p>

              <div className="mi-regen-frame">
                <p className="mi-regen-same">{copy.phases.a.sameOdds}</p>
                <HonestyChip kind="example" className="mi-honesty-aside" />
              </div>

              <p className="mi-regen-diagnosis">{reveal.diagnosis}</p>
            </div>

            <p className="mi-note mt-5">{reveal.bridge}</p>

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
