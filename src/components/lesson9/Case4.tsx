"use client";

import { useState } from "react";
import {
  CASE_UI,
  CaseShell,
  Phase,
  Toggle,
} from "@/components/lesson9/CaseShell";
import { Case4Reveal } from "@/components/lesson9/Case4Reveal";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import { ProbabilityList } from "@/components/lesson9/ProbabilityList";
import { ReplyChunks } from "@/components/lesson9/StreamedReply";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import {
  EXCUSE_PROBS_RUN,
  REGEN_REPLY_A,
  REGEN_REPLY_B,
  REGEN_SPLIT_INDEX,
} from "@/lib/lesson9-data";
import { useLesson9Chrome, useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  firstDifference: "First difference",
  pickHistory: "Picks so far",
  topPick: "train",
  seeDiagnosis: "See the diagnosis →",
} as const;

/** Canned "random" picks (same every time). */
const SAMPLED_PICKS: readonly string[] = [
  "train",
  "alarm",
  "train",
  "cat",
  "alarm",
];

type BucketId = "sent" | "pick";

const SORT_ITEMS: readonly { id: string; text: string; bucket: BucketId }[] = [
  {
    id: "newChat",
    text: "You started a new chat, so the earlier messages weren't sent.",
    bucket: "sent",
  },
  {
    id: "sameInput",
    text: "Same input, same odds – one run took “train”, the other “alarm”.",
    bucket: "pick",
  },
  {
    id: "memory",
    text: "Memory notes were sent last time but not this time.",
    bucket: "sent",
  },
  {
    id: "regen",
    text: "You pressed Regenerate on the same message.",
    bucket: "pick",
  },
];

type Beat = "a" | "b";

export function Case4(props: Lesson9StepProps) {
  const copy = useLesson9StepCopy().case4;
  const chrome = useLesson9Chrome();
  const { a, b } = copy.phases;

  const [beat, setBeat] = useState<Beat>("a");
  const [prediction, setPrediction] = useState<string | null>(null);
  const [runs, setRuns] = useState(0);
  const [picks, setPicks] = useState<readonly string[]>([]);
  const [alwaysTop, setAlwaysTop] = useState(false);
  const [topTried, setTopTried] = useState(false);
  const [sorted, setSorted] = useState<Readonly<Record<string, string>>>({});
  const [interactiveDone, setInteractiveDone] = useState(false);

  const bothRuns = runs >= 2;
  const wheelDone = picks.length >= 3 && topTried;
  const allSorted = SORT_ITEMS.every((i) => sorted[i.id] != null);
  const lastPick = picks.length > 0 ? picks[picks.length - 1] : null;
  const beatAReady = bothRuns && wheelDone;

  const pick = () => {
    const next = alwaysTop
      ? UI.topPick
      : SAMPLED_PICKS[picks.length % SAMPLED_PICKS.length];
    if (alwaysTop) setTopTried(true);
    setPicks((p) => [...p, next]);
  };

  return (
    <CaseShell
      n={4}
      step={props}
      title={copy.title}
      complaint={copy.complaint}
      diagnoseWrong={copy.diagnoseWrong}
      diagnoseCause={copy.diagnoseCause}
      afterCauseCta={chrome.diagnose.afterCauseCta}
      interactiveTitle={copy.interactive}
      stageBeats
      interactiveDone={interactiveDone}
      revealOwnsContinue
      reveal={
        <Case4Reveal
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
            <ChoiceGroup
              legend={copy.prediction.prompt}
              options={[
                { id: "yes", label: copy.prediction.options.yes },
                { id: "no", label: copy.prediction.options.no },
                { id: "notSure", label: copy.prediction.options.notSure },
              ]}
              value={prediction}
              onChange={setPrediction}
              correctId="yes"
            />

            {prediction != null ? (
              <>
                <p className="mi-line mt-5">{a.title}</p>

                <div className="mi-actions mt-4">
                  <button
                    type="button"
                    className="mi-btn"
                    disabled={bothRuns}
                    onClick={() => setRuns((r) => Math.min(2, r + 1))}
                  >
                    {a.button}
                    {runs > 0 ? ` (${runs}/2)` : ""}
                  </button>
                </div>

                {runs >= 1 ? (
                  <div className="mi-regen-board mt-4">
                    <div
                      className={[
                        "mi-regen-card",
                        bothRuns ? "is-split" : "",
                      ].join(" ")}
                    >
                      <p className="mi-label">{a.columns.run1}</p>
                      <ReplyChunks
                        chunks={REGEN_REPLY_A}
                        markIndex={bothRuns ? REGEN_SPLIT_INDEX : null}
                        markLabel={UI.firstDifference}
                      />
                      {bothRuns ? (
                        <ProbabilityList
                          set={EXCUSE_PROBS_RUN}
                          selectedToken="train"
                        />
                      ) : null}
                    </div>
                    {runs >= 2 ? (
                      <div className="mi-regen-card is-split">
                        <p className="mi-label">{a.columns.run2}</p>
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
                    ) : null}
                  </div>
                ) : null}

                {runs >= 1 ? (
                  <HonestyChip kind="example" className="mt-3" />
                ) : null}

                {bothRuns ? (
                  <div className="mi-transcript-row mt-5">
                    <div className="mi-regen-wheel-main">
                      <p className="mi-feedback">{a.sameOdds}</p>
                      <p className="mi-label mt-4">{a.wheel}</p>
                      <div className="mi-regen-wheel">
                        <ProbabilityList
                          set={EXCUSE_PROBS_RUN}
                          selectedToken={lastPick}
                        />
                        <div className="mi-actions mt-3">
                          <button
                            type="button"
                            className="mi-btn"
                            onClick={pick}
                          >
                            {CASE_UI.pick}
                          </button>
                          <Toggle
                            label={a.alwaysTop}
                            pressed={alwaysTop}
                            onChange={setAlwaysTop}
                          />
                        </div>
                        {picks.length > 0 ? (
                          <p className="mi-readout mt-3">
                            {UI.pickHistory}:{" "}
                            <span className="mi-mono">
                              {picks.join(" · ")}
                            </span>
                          </p>
                        ) : null}
                      </div>
                      {wheelDone ? (
                        <p className="mi-note mt-4">{a.explain}</p>
                      ) : null}
                    </div>
                    <aside className="mi-transcript-aside">
                      <HonestyChip
                        kind="illustrative"
                        className="mi-honesty-aside"
                      />
                    </aside>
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
              </>
            ) : null}
          </Phase>
        ) : null}

        {beat === "b" ? (
          <Phase>
            <p className="mi-line">{b.title}</p>
            <div className="mi-sort-board mt-4">
              {SORT_ITEMS.map((item) => (
                <div key={item.id} className="mi-sort-card">
                  <ChoiceGroup
                    legend={item.text}
                    options={[
                      { id: "sent", label: b.bucketSent },
                      { id: "pick", label: b.bucketPick },
                    ]}
                    value={sorted[item.id] ?? null}
                    onChange={(id) =>
                      setSorted((s) => ({ ...s, [item.id]: id }))
                    }
                    correctId={item.bucket}
                  />
                </div>
              ))}
            </div>
            {allSorted ? (
              <>
                <p className="mi-note mt-5">{b.explain}</p>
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
