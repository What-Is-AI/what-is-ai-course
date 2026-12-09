"use client";

import { useEffect, useState } from "react";
import {
  ModelInspectionContinue,
  ModelInspectionFrame,
  ModelInspectionLine,
  ModelInspectionTitle,
} from "@/components/lesson9/ModelInspectionFrame";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import {
  OPENING_COMPLAINT_IDS,
  type OpeningComplaintId,
} from "@/lib/lesson9-data";
import { useLesson9Chrome, useLesson9StepCopy } from "@/lib/useLesson9Copy";

type Screen = 1 | 2;

export function Opening({
  onContinue,
  gateOpen,
  onGate,
  onPickedComplaints,
}: Lesson9StepProps) {
  const copy = useLesson9StepCopy().opening;
  const chrome = useLesson9Chrome();
  const [screen, setScreen] = useState<Screen>(1);
  const [picked, setPicked] = useState<Set<OpeningComplaintId>>(
    () => new Set(),
  );

  useEffect(() => {
    if (screen === 2 && !gateOpen) onGate();
  }, [screen, gateOpen, onGate]);

  const toggle = (id: OpeningComplaintId) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      onPickedComplaints?.(next);
      return next;
    });
  };

  return (
    <ModelInspectionFrame>
      {screen === 1 ? (
        <>
          <div className="mi-stage-copy">
            <ModelInspectionTitle>{copy.centralQuestion}</ModelInspectionTitle>
            <ModelInspectionLine>{copy.screen1.pickLine}</ModelInspectionLine>
          </div>
          <div
            className="mi-complaint-grid"
            role="group"
            aria-label={copy.screen1.pickLine}
          >
            {OPENING_COMPLAINT_IDS.map((id) => {
              const selected = picked.has(id);
              return (
                <button
                  key={id}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  className={[
                    "mi-complaint-card",
                    selected ? "is-selected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => toggle(id)}
                >
                  <span
                    className="mi-complaint-check"
                    aria-hidden
                    data-checked={selected ? "true" : "false"}
                  >
                    {selected ? "✓" : ""}
                  </span>
                  <span className="mi-complaint-label">
                    {copy.screen1.cards[id]}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mi-continue mt-6">
            <button
              type="button"
              className="mi-btn"
              disabled={picked.size === 0}
              onClick={() => setScreen(2)}
            >
              {copy.screen1.cta}
            </button>
          </div>
        </>
      ) : (
        <div className="mi-opening-split">
          <div className="mi-opening-main">
            <div className="mi-stage-copy">
              <ModelInspectionTitle>{copy.screen2.title}</ModelInspectionTitle>
              <ModelInspectionLine>{copy.screen2.intro}</ModelInspectionLine>
            </div>
            <div className="mi-check-steps" role="list">
              <div className="mi-check-step" role="listitem">
                <span className="mi-check-num" aria-hidden>
                  1
                </span>
                <p className="mi-check-text">{copy.screen2.q1}</p>
              </div>
              <div className="mi-check-step" role="listitem">
                <span className="mi-check-num" aria-hidden>
                  2
                </span>
                <p className="mi-check-text">{copy.screen2.q2}</p>
              </div>
            </div>
            <ModelInspectionContinue
              label={copy.screen2.cta}
              onClick={onContinue}
              disabled={!gateOpen}
            />
          </div>

          <aside
            className="mi-case-rail"
            aria-label={copy.screen2.casesLabel}
          >
            <p className="mi-case-rail-label">{copy.screen2.casesLabel}</p>
            <ol className="mi-case-rail-list">
              {OPENING_COMPLAINT_IDS.map((id, index) => {
                const hadThis = picked.has(id);
                return (
                  <li
                    key={id}
                    className={[
                      "mi-case-rail-item",
                      hadThis ? "is-picked" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <span className="mi-case-rail-index" aria-hidden>
                      {index + 1}
                    </span>
                    <div className="mi-case-rail-body">
                      <span className="mi-case-rail-text">
                        {copy.screen1.cards[id]}
                      </span>
                      {hadThis ? (
                        <span className="mi-case-rail-badge">
                          {chrome.diagnose.hadThis}
                        </span>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      )}
    </ModelInspectionFrame>
  );
}
