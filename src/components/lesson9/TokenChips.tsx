"use client";

import { interpolate } from "@/i18n/translate";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

type Props = {
  tokens: readonly string[];
  /** Indices drawn with the "split / differs" emphasis (plus a text marker). */
  marked?: readonly number[];
  markLabel?: string;
  /** Index of a token that was just added (shown with a "new" tag). */
  newIndex?: number;
  newLabel?: string;
  ariaLabel: string;
  /** Hide the plain-text equivalent line. */
  hidePlain?: boolean;
};

/** A leading space belongs to the token that follows it. Show that visibly. */
function visible(token: string): { lead: boolean; text: string } {
  if (token === " ") return { lead: false, text: "␣" };
  const lead = token.startsWith(" ");
  return { lead, text: lead ? token.slice(1) : token };
}

/** Token sequence with visible boundaries and a plain-text equivalent. */
export function TokenChips({
  tokens,
  marked = [],
  markLabel,
  newIndex,
  newLabel,
  ariaLabel,
  hidePlain = false,
}: Props) {
  const chrome = useLesson9Chrome();
  const plain = tokens.map((t) => `“${t.replace(/ /g, "␣")}”`).join(" | ");

  return (
    <div className="mi-tokens-wrap">
      <ul className="mi-tokens" aria-label={ariaLabel}>
        {tokens.map((token, i) => {
          const v = visible(token);
          const isMarked = marked.includes(i);
          const isNew = newIndex === i;
          return (
            <li
              key={`${i}-${token}`}
              className={[
                "mi-token",
                isMarked ? "is-marked" : "",
                isNew ? "is-new" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {v.lead ? (
                <span className="mi-token-space" aria-hidden>
                  ·
                </span>
              ) : null}
              <span>{v.text}</span>
              {isMarked && markLabel ? (
                <span className="mi-token-tag"> ({markLabel})</span>
              ) : null}
              {isNew && newLabel ? (
                <span className="mi-token-tag"> ({newLabel})</span>
              ) : null}
            </li>
          );
        })}
      </ul>
      {hidePlain ? null : (
        <p className="mi-readout">
          {interpolate(chrome.shared.tokenCount, { count: tokens.length })}
          {" · "}
          {interpolate(chrome.shared.tokensPlain, { tokens: plain })}
        </p>
      )}
    </div>
  );
}
