import type { SpineExtras } from "@/lib/lesson9-data";

/** Props shared by every Lesson 9 step component. */
export type Lesson9StepProps = {
  onContinue: () => void;
  gateOpen: boolean;
  onGate: () => void;
  reducedMotion: boolean;
  /** Light the pipeline spine up to (and including) this node index. */
  onSpineReach?: (index: number) => void;
  /** Opening wall picks – badge “You've had this one” on matching cases. */
  pickedComplaints?: ReadonlySet<string>;
  onPickedComplaints?: (ids: ReadonlySet<string>) => void;
  /** Running diagnosis score (0–12). */
  diagnosisScore?: number;
  onDiagnosisScore?: (delta: number) => void;
  spineExtras?: SpineExtras;
};
