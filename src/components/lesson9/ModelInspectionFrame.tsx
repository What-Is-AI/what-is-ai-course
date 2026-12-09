"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useT } from "@/i18n/LocaleProvider";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

type FrameProps = {
  children: React.ReactNode;
  className?: string;
};

export function ModelInspectionFrame({ children, className = "" }: FrameProps) {
  const reduceMotion = useReducedMotion();
  // Stable cases keep the frame still; only the inner stage slot animates.
  const stable = className.includes("mi-case-stable");

  return (
    <motion.div
      initial={
        reduceMotion || stable ? false : { opacity: 0, y: 12 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduceMotion || stable
          ? { duration: 0 }
          : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
      }
      className={`flex flex-1 flex-col ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ModelInspectionTitle({
  plaque,
  children,
}: {
  plaque?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="lesson-heading mb-5 max-w-3xl">
      {plaque ? <p className="mi-eyebrow mb-2">{plaque}</p> : null}
      <h2 className="mi-title">{children}</h2>
    </div>
  );
}

export function ModelInspectionLine({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={`mi-line ${className}`.trim()}>{children}</p>;
}

export function ModelInspectionContinue({
  label,
  onClick,
  disabled = false,
  className = "",
}: {
  label?: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const t = useT();
  const chrome = useLesson9Chrome();
  const resolvedLabel = label ?? t("lesson9.shared.continue");
  return (
    <div className={`mi-continue ${className || "mt-8"}`.trim()}>
      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.985 }}
        className="mi-btn"
        aria-describedby={disabled ? "mi-gate-hint" : undefined}
      >
        {resolvedLabel}
      </motion.button>
      {disabled ? (
        <p id="mi-gate-hint" className="mi-hint" role="status">
          {chrome.shared.gateHint}
        </p>
      ) : null}
    </div>
  );
}
