"use client";

import { useState } from "react";
import { CaseShell, Phase } from "@/components/lesson9/CaseShell";
import { Case5Reveal } from "@/components/lesson9/Case5Reveal";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import { ProbabilityList } from "@/components/lesson9/ProbabilityList";
import { StreamedReply } from "@/components/lesson9/StreamedReply";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import {
  DRAGON_CONTINUATION,
  DRAGON_PROBS,
  PRIME_DIVISIBILITY_ALONE,
  PRIME_FORCED_NO,
} from "@/lib/lesson9-data";
import { useLesson9Chrome, useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  force: "Force",
  continuing: "Continuing from the forced word",
  forcedReply: "Reply after forcing “No”",
  ask: "Ask on its own",
  alone: "Asked on its own",
  seeDiagnosis: "See the diagnosis →",
} as const;

type Beat = "a" | "b";

export function Case5(props: Lesson9StepProps) {
  const copy = useLesson9StepCopy().case5;
  const chrome = useLesson9Chrome();
  const { a, b } = copy.phases;
  const reducedMotion = props.reducedMotion;

  const [beat, setBeat] = useState<Beat>("a");
  const [forcedDragon, setForcedDragon] = useState(false);
  const [dragonDone, setDragonDone] = useState(false);
  const [forcedNo, setForcedNo] = useState(false);
  const [noDone, setNoDone] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);
  const [interactiveDone, setInteractiveDone] = useState(false);

  return (
    <CaseShell
      n={5}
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
        <Case5Reveal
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
            <p className="mi-line">{a.bridge}</p>
            <p className="mi-label mt-4">{a.title}</p>

            <div className="mi-transcript-row mt-4">
              <div className="mi-force-main">
                <p className="mi-prompt mi-mono">{a.prefix}</p>
                <div className="mi-force-board">
                  <ProbabilityList
                    set={DRAGON_PROBS}
                    selectedToken={forcedDragon ? a.strangeWord : null}
                  />
                  <div className="mi-actions mt-3">
                    <button
                      type="button"
                      className="mi-btn"
                      disabled={forcedDragon}
                      onClick={() => setForcedDragon(true)}
                    >
                      {UI.force} “{a.strangeWord}” ({a.strangeOdds})
                    </button>
                  </div>
                </div>

                {forcedDragon ? (
                  <div className="mi-force-result mt-4">
                    <StreamedReply
                      chunks={DRAGON_CONTINUATION}
                      label={UI.continuing}
                      reducedMotion={reducedMotion}
                      onComplete={() => setDragonDone(true)}
                    />
                    <HonestyChip kind="example" className="mt-3" />
                  </div>
                ) : null}

                {dragonDone ? (
                  <>
                    <p className="mi-note mt-4">{a.explain}</p>
                    <div className="mi-continue mt-6">
                      <button
                        type="button"
                        className="mi-btn"
                        onClick={() => setBeat("b")}
                      >
                        {a.nextCta}
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
              <aside className="mi-transcript-aside">
                <HonestyChip
                  kind="illustrative"
                  className="mi-honesty-aside"
                />
              </aside>
            </div>
          </Phase>
        ) : null}

        {beat === "b" ? (
          <Phase>
            <div className="mi-study-board">
              <p className="mi-line">{b.studyAsk}</p>
              <p className="mi-note mi-study-note">{b.studyPrimeNote}</p>
              <p className="mi-line mt-4">{b.studyClaim}</p>
              <div className="mi-study-check mt-4">
                <p className="mi-feedback is-warn">{b.studyCheck}</p>
                <p className="mi-feedback mt-2">{b.studyVerdict}</p>
              </div>
              <p className="mi-choice-legend mt-5">{b.tryIt}</p>
              {!forcedNo ? (
                <div className="mi-actions mt-3">
                  <button
                    type="button"
                    className="mi-btn"
                    onClick={() => setForcedNo(true)}
                  >
                    {b.startCta}
                  </button>
                </div>
              ) : null}
            </div>

            {forcedNo ? (
              <div className="mi-prime-board mt-5">
                <div className="mi-prime-card is-active">
                  <div className="mi-force-result">
                    <StreamedReply
                      chunks={PRIME_FORCED_NO}
                      label={UI.forcedReply}
                      reducedMotion={reducedMotion}
                      onComplete={() => setNoDone(true)}
                    />
                    <HonestyChip kind="example" className="mt-3" />
                  </div>
                </div>

                {prediction != null ? (
                  <div
                    className={[
                      "mi-prime-card",
                      asked ? "is-active" : "",
                    ].join(" ")}
                  >
                    <p className="mi-prompt">{b.freshQuestion}</p>
                    <div className="mi-actions mt-3">
                      <button
                        type="button"
                        className="mi-btn"
                        disabled={asked}
                        onClick={() => setAsked(true)}
                      >
                        {UI.ask}
                      </button>
                    </div>
                    {asked ? (
                      <div className="mi-force-result mt-3">
                        <p className="mi-reply">
                          <span className="mi-label">{UI.alone}</span>{" "}
                          {PRIME_DIVISIBILITY_ALONE}
                        </p>
                        <HonestyChip kind="example" className="mt-3" />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            {noDone ? (
              <div className="mt-5">
                <ChoiceGroup
                  legend={b.predictionPrompt}
                  options={[
                    { id: "yes", label: b.predictionOptions.yes },
                    { id: "no", label: b.predictionOptions.no },
                  ]}
                  value={prediction}
                  onChange={setPrediction}
                  correctId="yes"
                />
              </div>
            ) : null}

            {asked ? (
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
