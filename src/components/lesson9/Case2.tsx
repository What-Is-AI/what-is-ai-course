"use client";

import { useState } from "react";
import { CASE_UI, CaseShell, Phase } from "@/components/lesson9/CaseShell";
import { Case2Reveal } from "@/components/lesson9/Case2Reveal";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import { TokenChips } from "@/components/lesson9/TokenChips";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import {
  SECOND_WORD_TOKENS,
  STRAWBERRY_LETTER_TOKENS,
  STRAWBERRY_TOKENS,
  type TokenPiece,
} from "@/lib/lesson9-data";
import { useLesson9Chrome, useLesson9StepCopy } from "@/lib/useLesson9Copy";

const UI = {
  cut: "Cut",
  cutTokens: "tokens",
  numbers: "What the model receives",
  codeResult: "Program result: 3",
  strawberry: "strawberry",
  unbelievable: "unbelievable",
  seeDiagnosis: "See the diagnosis →",
} as const;

function pieces(tokens: readonly TokenPiece[]): string[] {
  return tokens.map((t) => t.text);
}

type Beat = "a" | "b" | "c";

export function Case2(props: Lesson9StepProps) {
  const copy = useLesson9StepCopy().case2;
  const chrome = useLesson9Chrome();
  const { a, b, c } = copy.phases;

  const [beat, setBeat] = useState<Beat>("a");
  const [cutFirst, setCutFirst] = useState(false);
  const [cutSecond, setCutSecond] = useState(false);
  const [count, setCount] = useState<string | null>(null);
  const [spelled, setSpelled] = useState(false);
  const [coded, setCoded] = useState(false);
  const [interactiveDone, setInteractiveDone] = useState(false);

  const bothCut = cutFirst && cutSecond;
  const bothFixes = spelled && coded;

  return (
    <CaseShell
      n={2}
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
        <Case2Reveal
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
            <div className="mi-cut-board mt-4">
              <div className={["mi-cut-card", cutFirst ? "is-cut" : ""].join(" ")}>
                <button
                  type="button"
                  className="mi-btn-secondary"
                  disabled={cutFirst}
                  onClick={() => setCutFirst(true)}
                >
                  {UI.cut}: {UI.strawberry}
                </button>
                {cutFirst ? (
                  <TokenChips
                    tokens={pieces(STRAWBERRY_TOKENS)}
                    ariaLabel={`${UI.strawberry} ${UI.cutTokens}`}
                  />
                ) : (
                  <p className="mi-cut-placeholder mi-mono">{UI.strawberry}</p>
                )}
              </div>
              <div
                className={["mi-cut-card", cutSecond ? "is-cut" : ""].join(" ")}
              >
                <button
                  type="button"
                  className="mi-btn-secondary"
                  disabled={cutSecond}
                  onClick={() => setCutSecond(true)}
                >
                  {UI.cut}: {UI.unbelievable}
                </button>
                {cutSecond ? (
                  <TokenChips
                    tokens={pieces(SECOND_WORD_TOKENS)}
                    ariaLabel={`${UI.unbelievable} ${UI.cutTokens}`}
                  />
                ) : (
                  <p className="mi-cut-placeholder mi-mono">{UI.unbelievable}</p>
                )}
              </div>
            </div>
            {cutFirst || cutSecond ? (
              <HonestyChip kind="exampleTokens" className="mt-4" />
            ) : null}
            {bothCut ? (
              <>
                <p className="mi-note mt-4">{a.explain}</p>
                <div className="mi-continue mt-6">
                  <button
                    type="button"
                    className="mi-btn"
                    onClick={() => setBeat("b")}
                  >
                    {CASE_UI.next}
                  </button>
                </div>
              </>
            ) : null}
          </Phase>
        ) : null}

        {beat === "b" ? (
          <Phase>
            <p className="mi-line">{b.title}</p>
            <div className="mi-transcript-row mt-4">
              <div className="mi-berry-map-main">
                <ul className="mi-token-map" aria-label={UI.strawberry}>
                  {STRAWBERRY_TOKENS.map((t) => (
                    <li key={t.id} className="mi-token-map-row">
                      <span className="mi-token-map-text">{t.text}</span>
                      <span className="mi-token-map-arrow" aria-hidden>
                        →
                      </span>
                      <span className="mi-token-map-id mi-mono">{t.tokenId}</span>
                    </li>
                  ))}
                </ul>
                <div className="mi-berry-receive mt-4">
                  <p className="mi-composer-label">{UI.numbers}</p>
                  <ul className="mi-strip" aria-label={UI.numbers}>
                    {STRAWBERRY_TOKENS.map((t) => (
                      <li key={t.id} className="mi-strip-cell mi-mono">
                        {t.tokenId}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <aside className="mi-transcript-aside">
                <HonestyChip
                  kind="exampleTokens"
                  className="mi-honesty-aside"
                />
              </aside>
            </div>
            <div className="mt-5">
              <ChoiceGroup
                legend={b.question}
                options={[
                  { id: "two", label: b.choices.two },
                  { id: "three", label: b.choices.three },
                  { id: "cantTell", label: b.choices.cantTell },
                ]}
                value={count}
                onChange={setCount}
                correctId="cantTell"
                feedbackById={{
                  cantTell: b.feedbackCantTell,
                  two: b.feedbackGuess,
                  three: b.feedbackGuess,
                }}
              />
            </div>
            {count != null ? (
              <>
                <p className="mi-note mt-4">{b.explain}</p>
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
            <div className="mi-fix-board mt-4">
              <div
                className={[
                  "mi-fix-card",
                  spelled ? "is-done" : "",
                ].join(" ")}
              >
                <button
                  type="button"
                  className="mi-btn-secondary"
                  disabled={spelled}
                  onClick={() => setSpelled(true)}
                >
                  {c.spellButton}
                </button>
                {spelled ? (
                  <div className="mi-fix-result">
                    <p className="mi-prompt mi-mono">{c.spelled}</p>
                    <TokenChips
                      tokens={STRAWBERRY_LETTER_TOKENS}
                      ariaLabel={c.spelled}
                      hidePlain
                    />
                    <p className="mi-note">{c.spellExplain}</p>
                  </div>
                ) : null}
              </div>
              <div
                className={["mi-fix-card", coded ? "is-done" : ""].join(" ")}
              >
                <button
                  type="button"
                  className="mi-btn-secondary"
                  disabled={coded}
                  onClick={() => setCoded(true)}
                >
                  {c.codeButton}
                </button>
                {coded ? (
                  <div className="mi-fix-result">
                    <p className="mi-prompt mi-mono">{UI.codeResult}</p>
                    <p className="mi-note">{c.codeExplain}</p>
                  </div>
                ) : null}
              </div>
            </div>
            {spelled || coded ? (
              <HonestyChip kind="example" className="mt-4" />
            ) : null}
            {bothFixes ? (
              <div className="mi-continue mt-6">
                <button
                  type="button"
                  className="mi-btn"
                  onClick={() => setInteractiveDone(true)}
                >
                  {UI.seeDiagnosis}
                </button>
              </div>
            ) : null}
          </Phase>
        ) : null}
      </div>
    </CaseShell>
  );
}
