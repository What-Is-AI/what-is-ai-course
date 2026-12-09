"use client";

import { useEffect, useId, useState } from "react";
import { RIVERTON_SNIPPETS } from "@/lib/lesson9-data";
import { useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  caseLabel: "Case 6 · It gave me outdated news",
  badge: "Actually wrong: old knowledge, no search used",
  searchOff: "Search off",
  searchOn: "Search on",
  rowQuestion: "Question",
  rowAdded: "What's added",
  rowAnswer: "Answer",
  nothingAdded: "Nothing added. It only knows text up to June 2024.",
  answerOn: "Yes, it reopened yesterday.",
  whatToDoLabel: "What to do",
  whatToDoCta: "What can I do about it? →",
  nextCaseCta: "Next case →",
  studyTitle: "Study note",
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

type Tab = "off" | "on";

type Props = {
  reducedMotion: boolean;
  gateOpen: boolean;
  /** Skip to Screen B when reopening a finished case. */
  startOnActions?: boolean;
  onContinue: () => void;
};

/**
 * Case 6 reveal: Screen A (search off/on comparison) → Screen B (what to do).
 * Outer shell stays put; only the stage body swaps.
 */
export function Case6Reveal({
  reducedMotion,
  gateOpen,
  startOnActions = false,
  onContinue,
}: Props) {
  const copy = useLesson9StepCopy().case6;
  const reveal = copy.reveal;
  const a = copy.phases.a;
  const b = copy.phases.b;
  const [screen, setScreen] = useState<"why" | "do">(
    startOnActions ? "do" : "why",
  );
  const [tab, setTab] = useState<Tab>("off");
  const snip = RIVERTON_SNIPPETS.find((s) => !s.outdated) ?? RIVERTON_SNIPPETS[0];
  const snipDate = snip.date.toLowerCase();

  useEffect(() => {
    if (reducedMotion || startOnActions || screen !== "why") return;
    const root = document.querySelector(".mi-search-picture.is-animating");
    if (!root) return;
    const id = window.setTimeout(() => {
      root.classList.add("is-settled");
      root.classList.remove("is-animating");
    }, 900);
    return () => window.clearTimeout(id);
  }, [reducedMotion, startOnActions, screen]);

  const offCard = (
    <article className="mi-compare-card is-off">
      <h4 className="mi-compare-card-title">{UI.searchOff}</h4>
      <div className="mi-compare-row">
        <p className="mi-compare-label">{UI.rowQuestion}</p>
        <p className="mi-compare-body">{a.question}</p>
      </div>
      <div className="mi-compare-row">
        <p className="mi-compare-label">{UI.rowAdded}</p>
        <p className="mi-compare-body is-muted is-dashed">{UI.nothingAdded}</p>
      </div>
      <div className="mi-compare-row">
        <p className="mi-compare-label">{UI.rowAnswer}</p>
        <p className="mi-compare-body is-warn">
          <span aria-hidden>⚠</span> “{a.answer}”
        </p>
      </div>
    </article>
  );

  const onCard = (
    <article className="mi-compare-card is-on">
      <h4 className="mi-compare-card-title">{UI.searchOn}</h4>
      <div className="mi-compare-row">
        <p className="mi-compare-label">{UI.rowQuestion}</p>
        <p className="mi-compare-body">{a.question}</p>
      </div>
      <div className="mi-compare-row">
        <p className="mi-compare-label">{UI.rowAdded}</p>
        <p className="mi-compare-body">
          <span className="mi-compare-source">
            📰 {snip.title} · {snipDate}:
          </span>{" "}
          {snip.body}
        </p>
      </div>
      <div className="mi-compare-row">
        <p className="mi-compare-label">{UI.rowAnswer}</p>
        <p className="mi-compare-body is-ok">
          <span aria-hidden>✓</span> “{UI.answerOn}”
        </p>
      </div>
    </article>
  );

  return (
    <div className="mi-reveal mi-reveal-case6" role="region">
      <div key={screen} className="mi-stage-beat">
        {screen === "do" ? (
          <div className="mi-reveal-case6-do">
            <h3 className="mi-reveal-headline">{UI.whatToDoLabel}</h3>

            <ul className="mi-tip-list">
              <li>
                <span className="mi-tip-icon" aria-hidden>
                  📰
                </span>
                <span>{reveal.whatToDo}</span>
              </li>
            </ul>

            <p className="mi-hint mt-4">{reveal.acrossApps}</p>
            <p className="mi-note mt-3">{reveal.bridge}</p>

            <div className="mi-reveal-extras">
              <ExpandLine title={UI.studyTitle} body={copy.factCard} />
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
          <div className="mi-reveal-case6-why">
            <div className="mi-reveal-kicker">
              <p className="mi-case-label">{UI.caseLabel}</p>
              <p className="mi-reveal-badge is-warn" role="status">
                <span aria-hidden>⚠</span> {UI.badge}
              </p>
            </div>

            <h3 className="mi-reveal-headline">{reveal.keyLine}</h3>

            <div
              className={[
                "mi-search-picture",
                reducedMotion || startOnActions
                  ? "is-settled is-static"
                  : "is-animating",
              ].join(" ")}
            >
              <div className="mi-compare-tabs" role="tablist" aria-label="Search">
                <button
                  type="button"
                  role="tab"
                  className={[
                    "mi-compare-tab",
                    tab === "off" ? "is-active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-selected={tab === "off"}
                  onClick={() => setTab("off")}
                >
                  {UI.searchOff}
                </button>
                <button
                  type="button"
                  role="tab"
                  className={[
                    "mi-compare-tab",
                    tab === "on" ? "is-active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-selected={tab === "on"}
                  onClick={() => setTab("on")}
                >
                  {UI.searchOn}
                </button>
              </div>

              <div className="mi-compare-desktop" aria-hidden="false">
                {offCard}
                {onCard}
              </div>

              <div className="mi-compare-mobile" aria-live="polite">
                {tab === "off" ? offCard : onCard}
              </div>

              <p className="mi-reveal-explain">{b.explain}</p>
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
