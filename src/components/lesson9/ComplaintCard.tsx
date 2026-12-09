"use client";

import { useLesson9Chrome } from "@/lib/useLesson9Copy";

type Props = {
  complaint: string;
  /** When set, this AI reply is visually marked inside the quote. */
  aiAnswer?: string;
  hadThis?: boolean;
};

/** Quote-only complaint card. Title lives in the stage heading, not here. */
export function ComplaintCard({
  complaint,
  aiAnswer,
  hadThis = false,
}: Props) {
  const chrome = useLesson9Chrome();
  return (
    <div className="mi-panel mi-complaint">
      {hadThis ? (
        <div className="mi-complaint-head">
          <span className="mi-tag is-active">{chrome.diagnose.hadThis}</span>
        </div>
      ) : null}
      <p className="mi-complaint-quote">{renderComplaint(complaint, aiAnswer)}</p>
    </div>
  );
}

function renderComplaint(complaint: string, aiAnswer?: string) {
  if (!aiAnswer) return complaint;
  const idx = complaint.indexOf(aiAnswer);
  if (idx < 0) return complaint;
  const before = complaint.slice(0, idx);
  const after = complaint.slice(idx + aiAnswer.length);
  return (
    <>
      {before}
      <span className="mi-complaint-ai">“{aiAnswer}”</span>
      {after}
    </>
  );
}
