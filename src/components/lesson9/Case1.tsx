"use client";

import { useEffect, useRef, useState } from "react";
import { CASE_UI, CaseShell, Phase, Toggle } from "@/components/lesson9/CaseShell";
import { Case1Reveal } from "@/components/lesson9/Case1Reveal";
import { ChoiceGroup } from "@/components/lesson9/ChoiceGroup";
import { HonestyChip } from "@/components/lesson9/HonestyChip";
import type { Lesson9StepProps } from "@/components/lesson9/types";
import { interpolate } from "@/i18n/translate";
import {
  useLesson9Chrome,
  useLesson9StepCopy,
} from "@/lib/useLesson9Copy";
import type { DiagnoseTargetId } from "@/lib/lesson9-data";

const TYPE_MS = 28;

/** Types a canned line into the composer; respects reduced motion. */
function TypingMessage({
  text,
  reducedMotion,
  onDone,
}: {
  text: string;
  reducedMotion: boolean;
  onDone?: () => void;
}) {
  const [count, setCount] = useState(reducedMotion ? text.length : 0);
  const done = count >= text.length;
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!done || doneRef.current) return;
    doneRef.current = true;
    onDoneRef.current?.();
  }, [done]);

  useEffect(() => {
    if (reducedMotion || done) return;
    const id = window.setTimeout(() => setCount((n) => n + 1), TYPE_MS);
    return () => window.clearTimeout(id);
  }, [count, done, reducedMotion]);

  return (
    <p className="mi-composer-text" aria-label={text}>
      <span aria-hidden>{text.slice(0, count)}</span>
      {!done ? <span className="mi-composer-caret" aria-hidden /> : null}
    </p>
  );
}

const UI = {
  dropped: "(dropped)",
} as const;

/** Message-catalog lines widen `role` to `string`; keep that here. */
type ChatLine = {
  role: string;
  text: string;
  anchor?: boolean;
};

/** Growing chat for Phase C – more lines appear as the window fills. */
function GrowingWindow({
  batches,
  fill,
  full,
  youLabel,
  assistantLabel,
  droppedTag,
}: {
  batches: Record<string, readonly ChatLine[]>;
  fill: number;
  full: boolean;
  youLabel: string;
  assistantLabel: string;
  droppedTag: string;
}) {
  const maxBatch = Math.min(3, Math.floor(fill / METER_STEP));
  const lines: ChatLine[] = [];
  for (let i = 0; i <= maxBatch; i += 1) {
    const batch = batches[String(i)] ?? [];
    for (const line of batch) lines.push(line);
  }

  return (
    <ul className="mi-transcript mi-transcript-grow" aria-live="polite">
      {lines.map((m, i) => {
        const removed = full && Boolean(m.anchor);
        return (
          <li
            key={`${i}-${m.text.slice(0, 12)}`}
            className={[
              "mi-transcript-line",
              removed ? "is-removed" : "",
              fill > 0 && i >= lines.length - 3 ? "is-fresh" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span className="mi-transcript-role">
              {m.role === "you" ? youLabel : assistantLabel}
            </span>{" "}
            <span className="mi-mono">
              {removed ? <s>{m.text}</s> : m.text}
            </span>
            {removed ? (
              <span className="mi-transcript-tag"> {droppedTag}</span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function causeLabel(
  id: DiagnoseTargetId | null,
  chrome: ReturnType<typeof useLesson9Chrome>,
): string {
  if (!id) return "—";
  if (id === "tools" || id === "parameters" || id === "training") {
    return chrome.spine.side[id];
  }
  return chrome.spine.nodes[id];
}

const METER_STEP = 25;

type Beat = "a" | "b" | "c" | "d";

/** Rough, canned token estimate (illustrative, not a real tokenizer). */
function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function Case1(props: Lesson9StepProps) {
  const copy = useLesson9StepCopy().case1;
  const chrome = useLesson9Chrome();
  const { a, b, c, d } = copy.phases;

  const [beat, setBeat] = useState<Beat>("a");
  const [sent, setSent] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [bGuess, setBGuess] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);
  const [fill, setFill] = useState(0);
  const [memoryOn, setMemoryOn] = useState(true);
  const [memoryOffSeen, setMemoryOffSeen] = useState(false);
  const [interactiveDone, setInteractiveDone] = useState(false);
  const [typed, setTyped] = useState(props.reducedMotion);

  const full = fill >= 100;

  const transcript = [
    { id: "m1", role: "you" as const, text: b.userAway, removed: deleted },
    {
      id: "m2",
      role: "assistant" as const,
      text: b.assistantAck,
      removed: deleted,
    },
    { id: "m3", role: "you" as const, text: b.userAsk, removed: false },
  ];
  const tokenCount = transcript
    .filter((m) => !m.removed)
    .reduce((s, m) => s + estimateTokens(m.text), 0);

  return (
    <CaseShell
      n={1}
      step={props}
      title={copy.title}
      complaint={copy.complaint}
      diagnoseWrong={copy.diagnoseWrong}
      diagnoseCause={copy.diagnoseCause}
      wrongFeedbackRight={copy.diagnoseWrongRight}
      wrongFeedbackWrong={copy.diagnoseWrongWrong}
      causeFeedbackRight={copy.diagnoseCauseRight}
      causeFeedbackWrong={copy.diagnoseCauseWrong}
      afterCauseCta={copy.afterCauseCta}
      interactiveTitle={copy.interactive}
      stageBeats
      interactiveDone={interactiveDone}
      revealOwnsContinue
      reveal={
        <Case1Reveal
          reducedMotion={props.reducedMotion}
          gateOpen={props.gateOpen}
          startOnActions={props.gateOpen}
          onContinue={props.onContinue}
        />
      }
    >
      {({ cause }) => (
        <div key={beat} className="mi-stage-beat">
      {beat === "a" ? (
        <Phase>
          <p className="mi-line">
            {interpolate(a.guessLine, {
              pick: causeLabel(cause, chrome),
            })}
          </p>
          <p className="mi-line mt-3">{a.bridge}</p>
          <div className="mi-composer mt-5">
            <p className="mi-composer-label">{a.inputLabel}</p>
            <div
              className={["mi-composer-field", sent ? "is-sent" : ""].join(" ")}
              role="group"
              aria-label={a.inputLabel}
            >
              <TypingMessage
                text={a.message}
                reducedMotion={props.reducedMotion}
                onDone={() => setTyped(true)}
              />
              <button
                type="button"
                className="mi-btn"
                disabled={!typed || sent}
                onClick={() => setSent(true)}
              >
                {CASE_UI.send}
              </button>
            </div>
          </div>
          {sent ? (
            <div className="mt-4">
              <ChoiceGroup
                legend={a.predictionPrompt}
                options={[
                  { id: "inside", label: a.predictionOptions.inside },
                  { id: "memory", label: a.predictionOptions.memory },
                  { id: "outside", label: a.predictionOptions.outside },
                ]}
                value={prediction}
                onChange={setPrediction}
                correctId="outside"
                feedbackById={a.predictionFeedback}
              />
            </div>
          ) : null}
          {prediction != null ? (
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
          <p className="mi-line">{b.intro}</p>
          <div className="mi-transcript-row mt-4">
            <ul className="mi-transcript" aria-live="polite">
              {transcript.map((m) => (
                <li
                  key={m.id}
                  className={[
                    "mi-transcript-line",
                    m.removed ? "is-removed" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className="mi-transcript-role">
                    {m.role === "you" ? b.youLabel : b.assistantLabel}
                  </span>{" "}
                  <span className="mi-mono">
                    {m.removed ? <s>{m.text}</s> : m.text}
                  </span>
                  {m.removed ? (
                    <span className="mi-transcript-tag"> {b.notSentTag}</span>
                  ) : null}
                </li>
              ))}
              {deleted ? (
                <li className="mi-transcript-line is-new">
                  <span className="mi-transcript-role">{b.assistantLabel}</span>{" "}
                  <span className="mi-mono">{b.assistantAfter}</span>
                </li>
              ) : null}
            </ul>
            <aside className="mi-transcript-aside">
              <p className="mi-honesty mi-honesty-aside" role="note">
                {b.exampleNumbers}
              </p>
              <p className="mi-note mi-token-aside">
                {interpolate(b.tokenNote, { count: tokenCount })}
              </p>
            </aside>
          </div>

          {!deleted ? (
            <div className="mt-5">
              <p className="mi-note">{b.explain}</p>
              <ChoiceGroup
                legend={`${b.guessPrompt} ${b.guessHint}`}
                options={[
                  { id: "stillKnows", label: b.guessOptions.stillKnows },
                  { id: "wontKnow", label: b.guessOptions.wontKnow },
                  { id: "modelChanges", label: b.guessOptions.modelChanges },
                ]}
                value={bGuess}
                onChange={setBGuess}
                lockOnAnswer={false}
              />
              {bGuess ? (
                <div className="mi-actions mt-4">
                  <button
                    type="button"
                    className="mi-btn"
                    onClick={() => setDeleted(true)}
                  >
                    {b.removeCta}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <p className="mi-line mt-5">{b.afterLead}</p>
              <p className="mi-feedback mt-3">{b.afterDelete}</p>
              <p className="mi-note mt-3">{b.afterBridge}</p>
              <div className="mi-continue mt-6">
                <button
                  type="button"
                  className="mi-btn"
                  onClick={() => setBeat("c")}
                >
                  {b.nextCta}
                </button>
              </div>
            </>
          )}
        </Phase>
      ) : null}

      {beat === "c" ? (
        <Phase>
          <p className="mi-line mi-line-oneline">{c.intro}</p>
          <ul className="mi-meter mt-4">
            <li className="mi-meter-row">
              <span>{c.meter}</span>
              <span className="mi-meter-bar" aria-hidden>
                <span
                  className="mi-meter-fill"
                  style={{ width: `${Math.max(fill, 12)}%` }}
                />
              </span>
              <span className="mi-mono">{fill}%</span>
            </li>
          </ul>
          <div
            className={[
              "mi-transcript-row mi-phase-c-row mt-4",
              full ? "is-full" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <div className="mi-phase-c-main">
              <GrowingWindow
                batches={c.batches}
                fill={fill}
                full={full}
                youLabel={c.youLabel}
                assistantLabel={c.assistantLabel}
                droppedTag={UI.dropped}
              />
              <div className="mi-actions mt-4">
                <button
                  type="button"
                  className="mi-btn-secondary"
                  disabled={full}
                  onClick={() => setFill((f) => Math.min(100, f + METER_STEP))}
                >
                  {c.addCta}
                </button>
              </div>
              {full ? (
                <div className="mi-continue mt-4">
                  <button
                    type="button"
                    className="mi-btn"
                    onClick={() => setBeat("d")}
                  >
                    {CASE_UI.next}
                  </button>
                </div>
              ) : null}
            </div>
            <aside className="mi-transcript-aside mi-phase-c-aside">
              <HonestyChip kind="illustrative" className="mi-honesty-aside" />
              {full ? (
                <div className="mi-phase-c-notes">
                  <p className="mi-feedback is-warn">{c.full}</p>
                  <p className="mi-label">{c.droppedNote}</p>
                  <p className="mi-note">{c.explain}</p>
                </div>
              ) : null}
            </aside>
          </div>
        </Phase>
      ) : null}

      {beat === "d" ? (
        <Phase>
          <p className="mi-line">{d.intro}</p>
          <p className="mi-choice-legend mt-4">{d.task}</p>

          <div className="mi-memory-board mt-4">
            <div className="mi-memory-board-main">
              <p className="mi-composer-label">{d.inputLabel}</p>
              <ul className="mi-transcript mt-2" aria-live="polite">
                <li
                  className={[
                    "mi-transcript-line",
                    memoryOn ? "" : "is-removed",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className="mi-transcript-role">{d.notesLabel}</span>{" "}
                  <span className="mi-mono">
                    {memoryOn ? d.notes : <s>{d.notes}</s>}
                  </span>
                  {!memoryOn ? (
                    <span className="mi-transcript-tag"> (not sent)</span>
                  ) : null}
                </li>
                <li className="mi-transcript-line">
                  <span className="mi-transcript-role">{d.youLabel}</span>{" "}
                  <span className="mi-mono">{d.chatLine}</span>
                </li>
              </ul>
            </div>
            <aside className="mi-transcript-aside">
              <div className="mi-memory-switch">
                <p className="mi-composer-label">{d.switchLabel}</p>
                <Toggle
                  label={d.toggle}
                  pressed={memoryOn}
                  onChange={(next) => {
                    setMemoryOn(next);
                    if (!next) setMemoryOffSeen(true);
                  }}
                />
                <p className="mi-note mi-token-aside">
                  {memoryOn ? d.onHint : d.offHint}
                </p>
              </div>
            </aside>
          </div>

          {memoryOffSeen ? (
            <>
              <p className="mi-feedback mt-5">{d.afterOff}</p>
              <div className="mi-continue mt-6">
                <button
                  type="button"
                  className="mi-btn"
                  onClick={() => setInteractiveDone(true)}
                >
                  {d.nextCta}
                </button>
              </div>
            </>
          ) : null}
        </Phase>
      ) : null}
        </div>
      )}
    </CaseShell>
  );
}
