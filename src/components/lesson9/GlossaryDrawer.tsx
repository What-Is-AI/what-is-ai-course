"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLesson9Chrome, useLesson9Glossary } from "@/lib/useLesson9Copy";

/**
 * Mini-glossary of the nine core terms, available on every screen.
 * Toggle button + panel. Escape closes it and focus returns to the button.
 */
export function GlossaryDrawer() {
  const chrome = useLesson9Chrome();
  const terms = useLesson9Glossary();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      headingRef.current?.focus();
    } else if (wasOpen.current) {
      buttonRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="mi-glossary">
      <button
        ref={buttonRef}
        type="button"
        className="mi-btn-secondary mi-glossary-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {chrome.glossary.open}
      </button>
      <aside
        id={panelId}
        hidden={!open}
        className="mi-glossary-panel"
        aria-label={chrome.glossary.title}
      >
        <div className="mi-glossary-head">
          <h2 className="mi-glossary-title" tabIndex={-1} ref={headingRef}>
            {chrome.glossary.title}
          </h2>
          <button
            type="button"
            className="mi-btn-secondary"
            onClick={() => setOpen(false)}
          >
            {chrome.glossary.close}
          </button>
        </div>
        <p className="mi-hint">{chrome.glossary.intro}</p>
        <dl className="mi-glossary-list">
          {terms.map((entry) => (
            <div key={entry.id} className="mi-glossary-item">
              <dt>{entry.term}</dt>
              <dd>{entry.plain}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}
