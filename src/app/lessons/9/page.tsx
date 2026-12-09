import type { Metadata } from "next";
import { Lesson9Experience } from "@/components/lesson9/Lesson9Experience";
import { LessonSeoPage } from "@/components/seo/LessonSeoPage";
import { pageMetadata } from "@/lib/seo";

/** Lesson 9 – How Do LLMs Work? */
export const metadata: Metadata = pageMetadata("lessons/9");

export default function Lesson9Page() {
  return (
    <LessonSeoPage pageKey="lessons/9">
      <Lesson9Experience />
    </LessonSeoPage>
  );
}
