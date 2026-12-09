"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

const CHUNK_MS = 420;

type ReplyChunksProps = {
  chunks: readonly string[];
  /** Chunk index to mark (text marker + highlight). */
  markIndex?: number | null;
  markLabel?: string;
  /** Only render the first `shown` chunks (defaults to all). */
  shown?: number;
};

/** Plain, readable reply text with an optional "first difference" marker. */
export function ReplyChunks({
  chunks,
  markIndex = null,
  markLabel,
  shown,
}: ReplyChunksProps) {
  const visible = shown ?? chunks.length;
  return (
    <p className="mi-reply">
      {chunks.slice(0, visible).map((chunk, i) => {
        const marked = markIndex != null && i === markIndex;
        return (
          <span key={i} className={marked ? "mi-chunk is-diff" : "mi-chunk"}>
            {marked && markLabel ? (
              <span className="mi-marker">▸ {markLabel}: </span>
            ) : null}
            {chunk}
          </span>
        );
      })}
    </p>
  );
}

type Props = {
  chunks: readonly string[];
  label: string;
  reducedMotion: boolean;
  markIndex?: number | null;
  markLabel?: string;
  onComplete?: () => void;
  /** Hide transport controls (still offers "Show complete reply"). */
  compactControls?: boolean;
};

/**
 * Canned reply that appears a few words at a time.
 * - "Show complete reply" mode for screen-reader users (and anyone).
 * - Reduced motion: shows the whole reply immediately.
 * - Streaming text is aria-live="off"; only "Reply complete" is announced.
 * - Pause / Play / Step controls: timing is never required to follow it.
 */
export function StreamedReply({
  chunks,
  label,
  reducedMotion,
  markIndex = null,
  markLabel,
  onComplete,
  compactControls = false,
}: Props) {
  const chrome = useLesson9Chrome();
  const total = chunks.length;
  const [count, setShown] = useState(0);
  const [playing, setPlaying] = useState(true);
  // Reduced motion: the complete reply is shown at once (no timed reveal).
  const done = reducedMotion || count >= total;
  const shown = done ? total : count;
  const completeRef = useRef(onComplete);
  const firedRef = useRef(false);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!playing || done) return;
    const id = window.setTimeout(
      () => setShown((s) => Math.min(s + 1, total)),
      CHUNK_MS,
    );
    return () => window.clearTimeout(id);
  }, [playing, done, count, total]);

  useEffect(() => {
    if (done && !firedRef.current) {
      firedRef.current = true;
      completeRef.current?.();
    }
  }, [done]);

  const showComplete = useCallback(() => {
    setShown(total);
    setPlaying(false);
  }, [total]);

  return (
    <div className="mi-stream" aria-busy={!done}>
      <p className="mi-stream-label">{label}</p>
      <div aria-live="off">
        <ReplyChunks
          chunks={chunks}
          shown={shown}
          markIndex={markIndex}
          markLabel={markLabel}
        />
        {!done ? (
          <span className="mi-caret" aria-hidden>
            ▌
          </span>
        ) : null}
      </div>
      <p className="sr-only" role="status">
        {done
          ? chrome.shared.replyComplete
          : chrome.shared.generating}
      </p>
      {!done ? (
        <div className="mi-stream-controls">
          {compactControls ? null : (
            <>
              <button
                type="button"
                className="mi-btn-secondary"
                onClick={() => setPlaying((p) => !p)}
                aria-pressed={playing}
              >
                {playing ? chrome.shared.pause : chrome.shared.play}
              </button>
              <button
                type="button"
                className="mi-btn-secondary"
                onClick={() => {
                  setPlaying(false);
                  setShown(shown + 1);
                }}
              >
                {chrome.shared.step}
              </button>
            </>
          )}
          <button
            type="button"
            className="mi-btn-secondary"
            onClick={showComplete}
          >
            {chrome.shared.showComplete}
          </button>
        </div>
      ) : (
        <p className="mi-stream-done" aria-hidden>
          ✓ {chrome.shared.replyComplete}
        </p>
      )}
    </div>
  );
}
