"use client";

import { motion } from "framer-motion";
import { CourseFrame } from "@/components/lesson/CourseFrame";
import { StepChrome } from "@/components/lesson/StepChrome";
import { GlossaryDrawer } from "@/components/lesson9/GlossaryDrawer";
import { PipelineSpine } from "@/components/lesson9/PipelineSpine";
import { useT } from "@/i18n/LocaleProvider";
import type { SpineExtras } from "@/lib/lesson9-data";

type ModelInspectionShellProps = {
  step: number;
  totalSteps: number;
  onPrev?: () => void;
  onNext?: () => void;
  canNext?: boolean;
  litThrough: number;
  highlightIndex: number | null;
  spineExtras?: SpineExtras;
  spineTappable?: boolean;
  children: React.ReactNode;
};

export function ModelInspectionShell({
  step,
  totalSteps,
  onPrev,
  onNext,
  canNext,
  litThrough,
  highlightIndex,
  spineExtras,
  spineTappable = false,
  children,
}: ModelInspectionShellProps) {
  const t = useT();
  const progress = ((step + 1) / totalSteps) * 100;
  const showChrome = Boolean(onPrev && onNext);
  const allowNext = canNext ?? step < totalSteps - 1;

  return (
    <CourseFrame currentLesson={9}>
      <div className="model-inspection relative min-h-screen overflow-hidden">
        <div aria-hidden className="mi-field" />
        <div className="relative z-10 flex min-h-screen flex-col">
          <header className="mi-chrome">
            <div className="mi-chrome-row">
              <h1 className="mi-chrome-title">{t("lesson9.shell.wordmark")}</h1>
              <div className="mi-chrome-tools">
                <GlossaryDrawer />
                {showChrome ? (
                  <StepChrome
                    step={step}
                    totalSteps={totalSteps}
                    onPrev={onPrev!}
                    onNext={onNext!}
                    canPrev={step > 0}
                    canNext={allowNext}
                  />
                ) : null}
                <div className="mi-chrome-progress-wrap">
                  <div
                    className="mi-progress"
                    role="progressbar"
                    aria-valuemin={1}
                    aria-valuemax={totalSteps}
                    aria-valuenow={step + 1}
                    aria-label={t("common.stepOf", {
                      step: step + 1,
                      total: totalSteps,
                    })}
                  >
                    <motion.div
                      className="mi-progress-fill"
                      initial={false}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <PipelineSpine
              litThrough={litThrough}
              highlightIndex={highlightIndex}
              extras={spineExtras}
              tappable={spineTappable}
            />
          </header>

          <main className="lesson-shell-main mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-10 pt-3 sm:px-8">
            {children}
          </main>
        </div>
      </div>
    </CourseFrame>
  );
}
