"use client";

import { useEffect, useId, useState } from "react";
import { useLesson9StepCopy } from "@/lib/useLesson9Copy";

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
 * Case 1 reveal: Screen A (why / one framed picture) → Screen B (what to do).
 * Outer shell stays put; only the stage body swaps.
 */
export function Case1Reveal({
  reducedMotion,
  gateOpen,
  startOnActions = false,
  onContinue,
}: Props) {
  const copy = useLesson9StepCopy().case1.reveal;
  const pic = copy.picture;
  const [screen, setScreen] = useState<"why" | "do">(
    startOnActions ? "do" : "why",
  );

  useEffect(() => {
    if (reducedMotion || startOnActions || screen !== "why") return;
    const root = document.querySelector(".mi-cut-picture.is-animating");
    if (!root) return;
    const id = window.setTimeout(() => {
      root.classList.add("is-settled");
      root.classList.remove("is-animating");
    }, 900);
    return () => window.clearTimeout(id);
  }, [reducedMotion, startOnActions, screen]);

  return (
    <div className="mi-reveal mi-reveal-case1" role="region">
      <div key={screen} className="mi-stage-beat">
        {screen === "do" ? (
          <div className="mi-reveal-case1-do">
            <h3 className="mi-reveal-headline">{copy.whatToDoLabel}</h3>

            <ul className="mi-tip-list">
              <li>
                <span className="mi-tip-icon" aria-hidden>
                  🔁
                </span>
                <span>{copy.tips.repeat}</span>
              </li>
              <li>
                <span className="mi-tip-icon" aria-hidden>
                  📝
                </span>
                <span>{copy.tips.newChat}</span>
              </li>
            </ul>

            <div className="mi-reveal-extras">
              <ExpandLine
                title={copy.extras.learnTitle}
                body={copy.extras.learnBody}
              />
              <ExpandLine
                title={copy.extras.appsTitle}
                body={copy.extras.appsBody}
              />
            </div>

            <div className="mi-continue mt-6">
              <button
                type="button"
                className="mi-btn"
                onClick={onContinue}
                disabled={!gateOpen}
              >
                {pic.nextCaseCta}
              </button>
            </div>
          </div>
        ) : (
          <div className="mi-reveal-case1-why">
            <div className="mi-reveal-lede">
              <h3 className="mi-reveal-headline">{copy.headline}</h3>
              <aside className="mi-verdict-note" role="note">
                <p className="mi-verdict-line">
                  <span aria-hidden>✓</span> {copy.label}
                </p>
              </aside>
            </div>

            <div
              className={[
                "mi-cut-picture",
                reducedMotion || startOnActions
                  ? "is-settled is-static"
                  : "is-animating",
              ].join(" ")}
              role="img"
              aria-label={pic.aria}
            >
              <div className="mi-cut-above" aria-hidden="true">
                <p className="mi-cut-line is-out">
                  <span className="mi-cut-role">{pic.youLabel}</span>{" "}
                  {pic.awayLine}
                </p>
                <p className="mi-cut-line is-out">
                  <span className="mi-cut-role">{pic.assistantLabel}</span>{" "}
                  {pic.ackLine}
                </p>
              </div>

              <p className="mi-cut-rule" aria-hidden="true">
                <span className="mi-cut-rule-line" />
                <span className="mi-cut-rule-note">✂ {pic.cutCaption}</span>
                <span className="mi-cut-rule-line" />
              </p>

              <div className="mi-cut-frame">
                <p className="mi-cut-frame-label">{pic.windowTitle}</p>
                <p className="mi-cut-line is-soft">{pic.windowEllipsis}</p>
                <p className="mi-cut-line">
                  <span className="mi-cut-role">{pic.youLabel}</span>{" "}
                  {pic.askLine}
                </p>
              </div>

              <p className="mi-cut-arrow" aria-hidden="true">
                ↓
              </p>

              <p className="mi-cut-plan">
                <span className="mi-cut-plan-label">{pic.replyTitle}:</span>{" "}
                <span className="mi-cut-plan-body">{pic.planSnippet}</span>{" "}
                <span className="mi-cut-plan-warn">{pic.planWarn}</span>
              </p>
            </div>

            <div className="mi-continue mi-cut-cta">
              <button
                type="button"
                className="mi-btn"
                onClick={() => setScreen("do")}
              >
                {pic.whatToDoCta}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
