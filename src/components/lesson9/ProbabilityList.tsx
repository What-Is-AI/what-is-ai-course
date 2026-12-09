"use client";

import { interpolate } from "@/i18n/translate";
import type { HonestyKind, ProbSet } from "@/lib/lesson9-data";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";
import { HonestyChip } from "@/components/lesson9/HonestyChip";

type Props = {
  set: ProbSet;
  ariaLabel?: string;
  /** Token to mark as selected (text mark + styling). */
  selectedToken?: string | null;
  honesty?: HonestyKind;
  /** Optional heading line above the context (e.g. "Reply so far:"). */
  contextLabel?: string;
};

/**
 * Ranked next-token list. The context sentence always sits above the
 * probabilities, and every row carries a number (never colour alone).
 */
export function ProbabilityList({
  set,
  ariaLabel,
  selectedToken = null,
  honesty = "illustrative",
  contextLabel,
}: Props) {
  const chrome = useLesson9Chrome();
  const top = set.rows[0]?.token;

  return (
    <figure className="mi-prob">
      <figcaption className="mi-prob-context">
        <span className="mi-prob-context-label">
          {contextLabel ?? chrome.shared.contextLabel}
        </span>{" "}
        <span className="mi-mono">“{set.context} ___”</span>
      </figcaption>
      <ul
        className="mi-prob-list"
        aria-label={ariaLabel ?? chrome.shared.probabilityList}
      >
        {set.rows.map((row) => {
          const isSelected = selectedToken != null && row.token === selectedToken;
          return (
            <li
              key={row.token}
              className={`mi-prob-row${isSelected ? " is-selected" : ""}`}
            >
              <span className="mi-prob-token mi-mono">{row.token}</span>
              <span className="mi-prob-bar" aria-hidden>
                <span
                  className="mi-prob-bar-fill"
                  style={{ width: `${row.pct}%` }}
                />
              </span>
              <span className="mi-prob-pct mi-mono">{row.pct}%</span>
              <span className="mi-prob-tags">
                {row.token === top ? (
                  <span className="mi-tag">{chrome.shared.topMark}</span>
                ) : null}
                {isSelected ? (
                  <span className="mi-tag is-active">
                    ← {chrome.shared.selectedMark}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
        <li className="mi-prob-rest">
          {interpolate(chrome.shared.restOfVocabulary, { pct: set.restPct })}
        </li>
      </ul>
      <HonestyChip kind={honesty} />
    </figure>
  );
}
