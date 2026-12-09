"use client";

import { useLesson9Chrome } from "@/lib/useLesson9Copy";

type Props = {
  diagnosis: string;
  label: string;
  keyLine: string;
  bridge?: string;
  whatToDo: string;
  oneMoreThing?: string;
  acrossApps?: string;
  extra?: React.ReactNode;
};

/**
 * Case reveal: one primary column (verdict + key line + what to do),
 * secondary column for supporting copy. Keeps Advance visible on one screen.
 */
export function Reveal({
  diagnosis,
  label,
  keyLine,
  bridge,
  whatToDo,
  oneMoreThing,
  acrossApps,
  extra,
}: Props) {
  const chrome = useLesson9Chrome();
  const hasSecondary = Boolean(bridge || oneMoreThing || acrossApps || extra);

  return (
    <div
      className="mi-reveal"
      role="region"
      aria-label={chrome.diagnose.summaryLabel}
    >
      <div className="mi-reveal-primary">
        <p className="mi-tag is-active">{label}</p>
        <p className="mi-line">{diagnosis}</p>
        <p className="mi-pivot">{keyLine}</p>
        <p className="mi-reveal-todo">
          <strong>What to do:</strong> {whatToDo}
        </p>
      </div>

      {hasSecondary ? (
        <div className="mi-reveal-secondary">
          {bridge ? <p className="mi-line">{bridge}</p> : null}
          {oneMoreThing ? <p className="mi-line">{oneMoreThing}</p> : null}
          {acrossApps ? <p className="mi-hint">{acrossApps}</p> : null}
          {extra}
        </div>
      ) : null}
    </div>
  );
}
