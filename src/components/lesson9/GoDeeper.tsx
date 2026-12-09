"use client";

import { useId, useState } from "react";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

type Props = {
  title: string;
  children: React.ReactNode;
  onOpened?: () => void;
};

/** Optional, collapsed-by-default strip. Never needed for the main thread. */
export function GoDeeper({ title, children, onOpened }: Props) {
  const chrome = useLesson9Chrome();
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <section className={`mi-deeper ${open ? "is-open" : ""}`}>
      <p className="mi-eyebrow">
        {chrome.shared.goDeeper} · {chrome.shared.optional}
      </p>
      <h3 className="mi-deeper-title">{title}</h3>
      <button
        type="button"
        className="mi-btn-secondary"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpen((o) => {
            if (!o) onOpened?.();
            return !o;
          });
        }}
      >
        {open ? chrome.shared.hideDeeper : chrome.shared.goDeeper}
      </button>
      <div id={panelId} hidden={!open} className="mi-deeper-body">
        {children}
      </div>
    </section>
  );
}
