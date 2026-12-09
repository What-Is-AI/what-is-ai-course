"use client";

import { useState } from "react";
import {
  CASE_UI,
  CaseShell,
  Phase,
  Toggle,
} from "@/components/lesson9/CaseShell";
import { Case6Reveal } from "@/components/lesson9/Case6Reveal";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import { interpolate } from "@/i18n/translate";
import { RIVERTON_CUTOFF, RIVERTON_SNIPPETS } from "@/lib/lesson9-data";
import { useLesson9Chrome, useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  ask: "Ask",
  searchLabel: "Search",
  snippetsLabel: "Search results added to what the LLM is sent",
  answerPrefix: "Yes –",
  findBad: "Which result is out of date?",
  seeDiagnosis: "See the diagnosis →",
} as const;

/** "Learned from text up to: June 2024" → "June 2024". */
const CUTOFF_DATE = RIVERTON_CUTOFF.replace(/^[^:]*:\s*/, "");
const OUTDATED_ID = RIVERTON_SNIPPETS.find((s) => s.outdated)?.id;

type Beat = "a" | "b" | "c";

export function Case6(props: Lesson9StepProps) {
  const copy = useLesson9StepCopy().case6;
  const chrome = useLesson9Chrome();
  const { a, b, c } = copy.phases;

  const [beat, setBeat] = useState<Beat>("a");
  const [prediction, setPrediction] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);
  const [searchOn, setSearchOn] = useState(false);
  const [badPick, setBadPick] = useState<string | null>(null);
  const [interactiveDone, setInteractiveDone] = useState(false);

  return (
    <CaseShell
      n={6}
      step={props}
      title={copy.title}
      complaint={copy.complaint}
      complaintAi={copy.complaintAi}
      diagnoseWrong={copy.diagnoseWrong}
      diagnoseCause={copy.diagnoseCause}
      afterCauseCta={chrome.diagnose.afterCauseCta}
      interactiveTitle={copy.interactive}
      causeFeedback={{ tools: copy.diagnoseFeedback.tools }}
      stageBeats
      interactiveDone={interactiveDone}
      revealOwnsContinue
      reveal={
        <Case6Reveal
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
                { id: "intoModel", label: copy.prediction.options.intoModel },
                { id: "intoInput", label: copy.prediction.options.intoInput },
                {
                  id: "intoDatabase",
                  label: copy.prediction.options.intoDatabase,
                },
              ]}
              value={prediction}
              onChange={setPrediction}
              correctId="intoInput"
            />

            {prediction != null ? (
              <>
                <p className="mi-line mt-5">{a.title}</p>
                <div className="mi-composer mt-4">
                  <div
                    className={[
                      "mi-composer-field",
                      asked ? "is-sent" : "",
                    ].join(" ")}
                    role="group"
                    aria-label={a.question}
                  >
                    <p className="mi-composer-text">
                      <span className="mi-user-text">{a.question}</span>
                    </p>
                    <button
                      type="button"
                      className="mi-btn"
                      disabled={asked}
                      onClick={() => setAsked(true)}
                    >
                      {UI.ask}
                    </button>
                  </div>
                </div>

                {asked ? (
                  <div className="mi-transcript-row mt-4">
                    <div className="mi-search-main">
                      <div className="mi-search-result is-off">
                        <p className="mi-reply">{a.answer}</p>
                        <p className="mi-tag">
                          {interpolate(a.badge, { date: CUTOFF_DATE })}
                        </p>
                        <HonestyChip kind="example" className="mt-3" />
                        <p className="mi-note mt-3">{a.explain}</p>
                      </div>
                      <div className="mi-continue mt-6">
                        <button
                          type="button"
                          className="mi-btn"
                          onClick={() => setBeat("b")}
                        >
                          {CASE_UI.next}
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
              </>
            ) : null}
          </Phase>
        ) : null}

        {beat === "b" ? (
          <Phase>
            <p className="mi-line">{b.title}</p>
            <div className="mi-search-switch mt-4">
              <p className="mi-composer-label">{UI.searchLabel}</p>
              <Toggle
                label={UI.searchLabel}
                pressed={searchOn}
                onChange={setSearchOn}
              />
            </div>

            {searchOn ? (
              <>
                <div className="mi-search-board mt-4">
                  <div className="mi-search-panel">
                    <p className="mi-composer-label">{UI.snippetsLabel}</p>
                    <ul className="mi-search-list" aria-label={UI.snippetsLabel}>
                      {RIVERTON_SNIPPETS.map((s) => (
                        <li
                          key={s.id}
                          className={[
                            "mi-search-snip",
                            s.outdated ? "is-old" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        >
                          <p className="mi-stream-label">
                            {s.title} · {s.date}
                          </p>
                          <p className="mi-line">{s.body}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mi-search-result is-on">
                    <p className="mi-reply">
                      {UI.answerPrefix} {copy.story}
                    </p>
                    <HonestyChip kind="example" className="mt-3" />
                    <p className="mi-note mt-3">{b.explain}</p>
                  </div>
                </div>
                <div className="mi-continue mt-6">
                  <button
                    type="button"
                    className="mi-btn"
                    onClick={() => setBeat("c")}
                  >
                    {CASE_UI.next}
                  </button>
                </div>
              </>
            ) : null}
          </Phase>
        ) : null}

        {beat === "c" ? (
          <Phase>
            <p className="mi-line">{c.title}</p>
            <div className="mi-sort-board mt-4">
              <ChoiceGroup
                legend={UI.findBad}
                options={RIVERTON_SNIPPETS.map((s) => ({
                  id: s.id,
                  label: `${s.title} · ${s.date}: ${s.body}`,
                }))}
                value={badPick}
                onChange={setBadPick}
                correctId={OUTDATED_ID}
              />
            </div>
            {badPick != null ? (
              <>
                <p className="mi-note mt-5">{c.explain}</p>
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
