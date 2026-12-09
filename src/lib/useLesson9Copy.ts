"use client";

import { useMemo } from "react";
import { useLocale } from "@/i18n/LocaleProvider";
import { useMessageBranch } from "@/i18n/useMessageBranch";
import { getMessageNode } from "@/i18n/translate";
import en from "../../messages/lesson9/en.json";
import {
  CHALLENGE_QUESTIONS,
  GLOSSARY,
  GLOSSARY_IDS,
  type ChallengeQuestion,
  type GlossaryEntry,
} from "@/lib/lesson9-data";

export type Lesson9StepCopy = typeof en.lesson9.steps;
export type Lesson9Chrome = typeof en.lesson9.chrome;

export function useLesson9StepCopy(): Lesson9StepCopy {
  return useMessageBranch("lesson9.steps", en.lesson9.steps);
}

export function useLesson9Chrome(): Lesson9Chrome {
  return useMessageBranch("lesson9.chrome", en.lesson9.chrome);
}

type GlossaryMessages = Record<string, { term: string; plain: string }>;

/** The eight core terms, in script order, locale-aware. */
export function useLesson9Glossary(): GlossaryEntry[] {
  const { locale } = useLocale();
  return useMemo(() => {
    const node =
      getMessageNode<GlossaryMessages>(locale, "lesson9.glossary") ??
      getMessageNode<GlossaryMessages>("en", "lesson9.glossary");
    return GLOSSARY_IDS.map((id) => {
      const fallback = GLOSSARY.find((g) => g.id === id)!;
      const entry = node?.[id];
      return {
        id,
        term: entry?.term ?? fallback.term,
        plain: entry?.plain ?? fallback.plain,
      };
    });
  }, [locale]);
}

/** Locale-aware challenge questions (structure from data; labels from en fallback). */
export function useLesson9LocaleData(): {
  challengeQuestions: readonly ChallengeQuestion[];
} {
  return useMemo(
    () => ({
      challengeQuestions: CHALLENGE_QUESTIONS,
    }),
    [],
  );
}
