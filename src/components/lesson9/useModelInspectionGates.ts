"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import type { Lesson9StepId } from "@/lib/lesson9-data";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Persist step completion across back-nav so gates don't re-lock.
 * Also tracks prefers-reduced-motion so animated beats can show a static form.
 */
export function useModelInspectionGates(
  // Kept for parity with Lesson 8's hook signature.
  stepIds: readonly Lesson9StepId[],
) {
  void stepIds;
  const [completed, setCompleted] = useState<Set<string>>(() => new Set());
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  const isComplete = useCallback(
    (id: Lesson9StepId) => completed.has(id),
    [completed],
  );

  const markComplete = useCallback((id: Lesson9StepId) => {
    setCompleted((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  return { isComplete, markComplete, prefersReducedMotion };
}

export type ModelInspectionGates = ReturnType<typeof useModelInspectionGates>;
