"use client";

import { HONESTY_LABELS, type HonestyKind } from "@/lib/lesson9-data";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

type Props = {
  kind?: HonestyKind | "deterministic";
  className?: string;
  children?: React.ReactNode;
};

/**
 * Visible label on every display that isn't real model output.
 * Nothing in Lesson 9 is a live model: replies, tokens, probabilities and
 * attention strengths are canned and say so.
 */
export function HonestyChip({ kind = "illustrative", className = "", children }: Props) {
  const chrome = useLesson9Chrome();
  // Locale strings may not define every kind; fall back to the English label.
  const localized: Readonly<Record<string, string | undefined>> = chrome.honesty;
  const text =
    children ??
    (kind === "deterministic"
      ? localized.deterministic
      : (localized[kind] ?? HONESTY_LABELS[kind]));
  return (
    <p className={`mi-honesty ${className}`.trim()} role="note">
      {text}
    </p>
  );
}
