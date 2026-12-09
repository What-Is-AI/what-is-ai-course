"use client";

import { useState } from "react";
import {
  CASE_UI,
  CaseShell,
  Phase,
  SimilarityDots,
} from "@/components/lesson9/CaseShell";
import { Case3Reveal } from "@/components/lesson9/Case3Reveal";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import { ProbabilityList } from "@/components/lesson9/ProbabilityList";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import {
  BREAK_LOOP_BEST,
  BREAK_LOOP_RESULTS,
  EXCUSE_PROBS_ORIGINAL,
  EXCUSE_PROBS_PLAIN,
  GENERIC_REPLIES,
  type BreakLoopTipId,
} from "@/lib/lesson9-data";
import { useLesson9Chrome, useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  similarity: "Similarity to the first reply",
  showOdds: "Show the odds side by side",
  plain: "Plain request",
  original: "With “more original”",
  otherApp: "Another app",
  tried: "Tried so far",
  seeDiagnosis: "See the diagnosis →",
} as const;

type ChipKey =
  | "example"
  | "onlyYou"
  | "banCliches"
  | "fiveOptions"
  | "freshChat";

/** Copy chip key → BREAK_LOOP_RESULTS tip id. */
const CHIP_TIPS: readonly { key: ChipKey; tip: BreakLoopTipId }[] = [
  { key: "example", tip: "example" },
  { key: "onlyYou", tip: "detail" },
  { key: "banCliches", tip: "ban" },
  { key: "fiveOptions", tip: "options" },
  { key: "freshChat", tip: "fresh" },
];

const MAX_REPEATS = 3;

type Beat = "a" | "b";

export function Case3(props: Lesson9StepProps) {
  const copy = useLesson9StepCopy().case3;
  const chrome = useLesson9Chrome();
  const { a, b } = copy.phases;

  const [beat, setBeat] = useState<Beat>("a");
  const [sent, setSent] = useState(false);
  const [repeats, setRepeats] = useState(0);
  const [otherApp, setOtherApp] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [oddsOpen, setOddsOpen] = useState(false);
  const [bPrediction, setBPrediction] = useState<string | null>(null);
  const [tried, setTried] = useState<readonly BreakLoopTipId[]>([]);
  const [interactiveDone, setInteractiveDone] = useState(false);

  const sameReplies = GENERIC_REPLIES.filter((r) => r.source === "same");
  const otherReply = GENERIC_REPLIES.find((r) => r.source === "otherApp");
  const shown = [
    ...(sent ? sameReplies.slice(0, repeats + 1) : []),
    ...(otherApp && otherReply ? [otherReply] : []),
  ];

  const showPrediction = otherApp;
  const showOdds = otherApp && prediction != null;
  const bestTried = tried.includes(BREAK_LOOP_BEST);
  const beatAReady = oddsOpen;

  return (
    <CaseShell
      n={3}
      step={props}
      title={copy.title}
      complaint={copy.complaint}
      diagnoseWrong={copy.diagnoseWrong}
      diagnoseCause={copy.diagnoseCause}
      afterCauseCta={chrome.diagnose.afterCauseCta}
      interactiveTitle={copy.interactive}
      causeFeedback={{ training: copy.diagnoseFeedback.training }}
      stageBeats
      interactiveDone={interactiveDone}
      revealOwnsContinue
      reveal={
        <Case3Reveal
          reducedMotion={props.reducedMotion}
          gateOpen={props.gateOpen}
          startOnActions={props.gateOpen}
          onContinue={props.onContinue}
        />
      }
    >
      <div key={beat} className="mi-stage-beat">
        {beat === "a" ? (
          <Phase>
            <p className="mi-line">{a.title}</p>

            <div className="mi-composer mt-4">
              <div
                className={["mi-composer-field", sent ? "is-sent" : ""].join(
                  " ",
                )}
                role="group"
                aria-label={a.request}
              >
                <p className="mi-composer-text">
                  <span className="mi-user-text">{a.request}</span>
                </p>
                <button
                  type="button"
                  className="mi-btn"
                  disabled={sent}
                  onClick={() => setSent(true)}
                >
                  {CASE_UI.send}
                </button>
              </div>
            </div>

            {sent ? (
              <div className="mi-transcript-row mt-4">
                <div className="mi-generic-loop-main">
                  <ol className="mi-runs mi-generic-runs" aria-live="polite">
                    {shown.map((r) => (
                      <li
                        key={r.id}
                        className={[
                          "mi-generic-run",
                          r.source === "otherApp" ? "is-other" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        {r.source === "otherApp" ? (
                          <p className="mi-stream-label">{UI.otherApp}</p>
                        ) : null}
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
                  </ol>
                  <HonestyChip kind="example" className="mt-3" />

                  <div className="mi-actions mt-4">
                    <button
                      type="button"
                      className="mi-btn-secondary"
                      disabled={repeats >= MAX_REPEATS}
                      onClick={() =>
                        setRepeats((r) => Math.min(MAX_REPEATS, r + 1))
                      }
                    >
                      {a.moreOriginal} ({repeats}/{MAX_REPEATS})
                    </button>
                    <button
                      type="button"
                      className="mi-btn-secondary"
                      disabled={repeats < MAX_REPEATS || otherApp}
                      onClick={() => setOtherApp(true)}
                    >
                      {a.tryAnother}
                    </button>
                  </div>
                </div>
                <aside className="mi-transcript-aside">
                  <HonestyChip
                    kind="illustrative"
                    className="mi-honesty-aside"
                  />
                </aside>
              </div>
            ) : null}

            {showPrediction ? (
              <div className="mt-5">
                <ChoiceGroup
                  legend={a.predictionPrompt}
                  options={[
                    { id: "ignoring", label: a.predictionOptions.ignoring },
                    {
                      id: "cantProduce",
                      label: a.predictionOptions.cantProduce,
                    },
                    {
                      id: "barelyChange",
                      label: a.predictionOptions.barelyChange,
                    },
                  ]}
                  value={prediction}
                  onChange={setPrediction}
                  correctId="barelyChange"
                />
              </div>
            ) : null}

            {showOdds ? (
              <div className="mt-5">
                {!oddsOpen ? (
                  <div className="mi-actions">
                    <button
                      type="button"
                      className="mi-btn"
                      onClick={() => setOddsOpen(true)}
                    >
                      {UI.showOdds}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mi-odds-board">
                      <div className="mi-odds-card">
                        <p className="mi-label">{UI.plain}</p>
                        <ProbabilityList set={EXCUSE_PROBS_PLAIN} />
                      </div>
                      <div className="mi-odds-card">
                        <p className="mi-label">{UI.original}</p>
                        <ProbabilityList set={EXCUSE_PROBS_ORIGINAL} />
                      </div>
                    </div>
                    <p className="mi-feedback mt-4">{a.oddsExplain}</p>
                    <p className="mi-note mt-3">{a.trainingPull}</p>
                  </>
                )}
              </div>
            ) : null}

            {beatAReady ? (
              <div className="mi-continue mt-6">
                <button
                  type="button"
                  className="mi-btn"
                  onClick={() => setBeat("b")}
                >
                  {CASE_UI.next}
                </button>
              </div>
            ) : null}
          </Phase>
        ) : null}

        {beat === "b" ? (
          <Phase>
            <p className="mi-line">{b.title}</p>
            <div className="mt-4">
              <ChoiceGroup
                legend={b.predictionPrompt}
                options={CHIP_TIPS.map(({ key }) => ({
                  id: key,
                  label: b.chips[key].label,
                }))}
                value={bPrediction}
                onChange={setBPrediction}
                correctId="onlyYou"
              />
            </div>

            {bPrediction != null ? (
              <div className="mi-break-board mt-5">
                <div className="mi-break-tips">
                  <ul className="mi-break-tip-list" aria-label={b.title}>
                    {CHIP_TIPS.map(({ key, tip }) => {
                      const chip: { label: string; detail?: string } =
                        b.chips[key];
                      const done = tried.includes(tip);
                      const isBest = tip === BREAK_LOOP_BEST;
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            className={[
                              "mi-break-tip",
                              done ? "is-done" : "",
                              isBest && done ? "is-best" : "",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            aria-pressed={done}
                            onClick={() =>
                              setTried((t) =>
                                t.includes(tip) ? t : [...t, tip],
                              )
                            }
                          >
                            <span className="mi-break-tip-label">
                              {chip.label}
                            </span>
                            {chip.detail ? (
                              <span className="mi-break-tip-detail">
                                {chip.detail}
                              </span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {tried.length > 0 ? (
                  <aside className="mi-break-results">
                    <p className="mi-composer-label">{UI.tried}</p>
                    <ol className="mi-runs mi-generic-runs" aria-live="polite">
                      {tried.map((tip) => {
                        const result = BREAK_LOOP_RESULTS[tip];
                        return (
                          <li
                            key={tip}
                            className={[
                              "mi-generic-run",
                              tip === BREAK_LOOP_BEST ? "is-best" : "",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                          >
                            <p className="mi-reply">{result.text}</p>
                            <p className="mi-hint">
                              {UI.similarity}:{" "}
                              <SimilarityDots
                                similarity={result.similarity}
                                label={UI.similarity}
                              />
                            </p>
                          </li>
                        );
                      })}
                    </ol>
                    <HonestyChip kind="example" className="mt-3" />
                  </aside>
                ) : null}
              </div>
            ) : null}

            {bestTried ? (
              <>
                <p className="mi-feedback mt-5">{b.explain}</p>
                <div className="mi-continue mt-6">
                  <button
                    type="button"
                    className="mi-btn"
                    onClick={() => setInteractiveDone(true)}
                  >
                    {UI.seeDiagnosis}
                  </button>
                </div>
              </>
            ) : null}
          </Phase>
        ) : null}
      </div>
    </CaseShell>
  );
}
