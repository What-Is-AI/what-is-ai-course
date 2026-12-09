/**
 * Source of truth for Lesson 9 – How Do LLMs Work?
 * Learner-facing copy mirrors docs/lesson9-script.md (Script v3.1).
 *
 * Everything here is a CANNED demo. Nothing is output from a running model.
 */

export const LESSON9_META = {
  title: "How Do LLMs Work?",
  shortTitle: "How LLMs Work",
  mystery: "How does AI turn your message into an answer?",
} as const;

export const LESSON9_STEP_IDS = [
  "opening",
  "case-1",
  "case-2",
  "case-3",
  "case-4",
  "case-5",
  "case-6",
  "finale",
  "cold-case",
  "challenge",
  "closing",
] as const;

export type Lesson9StepId = (typeof LESSON9_STEP_IDS)[number];

export const EXCUSE_PROMPT =
  "Write a one-line excuse for being late to work.";

/* ─── Honesty labels ─────────────────────────────────────────────── */

export const HONESTY_KINDS = [
  "illustrative",
  "example",
  "conceptual",
  "representative",
  "exampleTokens",
  "baseModel",
] as const;

export type HonestyKind = (typeof HONESTY_KINDS)[number];

export const HONESTY_LABELS: Record<HonestyKind, string> = {
  illustrative: "Illustrative values.",
  example: "Example.",
  conceptual: "Conceptual.",
  representative: "Representative. Formats differ between apps.",
  exampleTokens: "Example tokenization.",
  baseModel: "Illustrative example of a base model’s continuation.",
};

export const DETERMINISTIC_SEEDS = {
  case3: 4101,
  case4: 4102,
  case5: 4103,
  finale: 4104,
  transition: 4105,
} as const;

/* ─── Glossary ───────────────────────────────────────────────────── */

export const GLOSSARY_IDS = [
  "token",
  "context",
  "contextWindow",
  "parameters",
  "nextTokenProbabilities",
  "pick",
  "addAndRepeat",
  "tool",
] as const;

export type GlossaryId = (typeof GLOSSARY_IDS)[number];

export type GlossaryEntry = {
  id: GlossaryId;
  term: string;
  plain: string;
};

export const GLOSSARY: readonly GlossaryEntry[] = [
  {
    id: "token",
    term: "Token",
    plain:
      "A chunk of text the model works with: a word, part of a word, or a symbol.",
  },
  {
    id: "context",
    term: "Context",
    plain:
      "Everything the model is given at this step: your message, the chat so far, any notes or search results.",
  },
  {
    id: "contextWindow",
    term: "Context window",
    plain: "How much text it can take in at once.",
  },
  {
    id: "parameters",
    term: "Parameters",
    plain: "The learned settings inside the network. Fixed once training ends.",
  },
  {
    id: "nextTokenProbabilities",
    term: "Next-token probabilities",
    plain: "A score for every possible next token.",
  },
  {
    id: "pick",
    term: "Pick (selection rule)",
    plain:
      "How one token is chosen from those probabilities (also called decoding).",
  },
  {
    id: "addAndRepeat",
    term: "Add and repeat (generation loop)",
    plain: "The chosen token joins the text, and the next one is predicted.",
  },
  {
    id: "tool",
    term: "Tool",
    plain:
      "Something the app adds around the model, such as web search or running code.",
  },
];

/* ─── Pipeline spine ─────────────────────────────────────────────── */

export type PipelineStageId =
  | "input"
  | "tokens"
  | "layers"
  | "probabilities"
  | "pick"
  | "addRepeat";

export type PipelineGroupId = PipelineStageId;

export type PipelineStage = {
  id: PipelineStageId;
  group: PipelineGroupId;
  index: number;
};

/** Main row left → right. Loop returns from addRepeat to tokens. */
export const PIPELINE_STAGES: readonly PipelineStage[] = [
  { id: "input", group: "input", index: 0 },
  { id: "tokens", group: "tokens", index: 1 },
  { id: "layers", group: "layers", index: 2 },
  { id: "probabilities", group: "probabilities", index: 3 },
  { id: "pick", group: "pick", index: 4 },
  { id: "addRepeat", group: "addRepeat", index: 5 },
] as const;

export const PIPELINE_GROUP_IDS: readonly PipelineGroupId[] = [
  "input",
  "tokens",
  "layers",
  "probabilities",
  "pick",
  "addRepeat",
] as const;

export const PIPELINE_LAST_INDEX = PIPELINE_STAGES.length - 1;
export const PIPELINE_TOKENS_INDEX = 1;
export const PIPELINE_LAYERS_INDEX = 2;

/** Diagnose targets: main stages + side boxes. */
export type DiagnoseTargetId =
  | PipelineStageId
  | "tools"
  | "parameters"
  | "training";

export const DIAGNOSE_TARGETS: readonly {
  id: DiagnoseTargetId;
  kind: "stage" | "side";
}[] = [
  { id: "input", kind: "stage" },
  { id: "tokens", kind: "stage" },
  { id: "layers", kind: "stage" },
  { id: "probabilities", kind: "stage" },
  { id: "pick", kind: "stage" },
  { id: "addRepeat", kind: "stage" },
  { id: "tools", kind: "side" },
  { id: "parameters", kind: "side" },
  { id: "training", kind: "side" },
] as const;

export type SpineExtras = {
  parametersGlow?: boolean;
  parametersDate?: boolean;
  toolsLit?: boolean;
  loopEmphasised?: boolean;
  /** When set, only these stages are lit (ignores cumulative litThrough). */
  litOnly?: readonly PipelineStageId[];
};

export type StepSpineConfig = {
  /** Highest main-row index lit at step entry (-1 = all grey). */
  base: number;
  highlight: number | null;
  extras?: SpineExtras;
};

/**
 * Cumulative lighting. Each case leaves its stage lit for later steps.
 * Finale lights Layers (2) so every stage is lit.
 */
export const STEP_SPINE: Record<Lesson9StepId, StepSpineConfig> = {
  opening: { base: -1, highlight: null },
  // Cases stay unhighlighted until Reveal calls onSpineReach.
  "case-1": { base: -1, highlight: null },
  "case-2": { base: 0, highlight: null },
  "case-3": {
    base: 1,
    highlight: null,
    extras: { parametersGlow: true },
  },
  "case-4": { base: 3, highlight: null },
  "case-5": {
    base: 4,
    highlight: null,
    extras: { loopEmphasised: true },
  },
  "case-6": {
    base: 5,
    highlight: null,
    extras: { toolsLit: true, parametersGlow: true },
  },
  finale: {
    base: 5,
    highlight: 2,
    extras: { toolsLit: true, parametersDate: true, loopEmphasised: true },
  },
  "cold-case": {
    base: -1,
    highlight: null,
    extras: { litOnly: ["input", "addRepeat"] },
  },
  challenge: {
    base: 5,
    highlight: null,
    extras: { toolsLit: true, loopEmphasised: true },
  },
  closing: {
    base: 5,
    highlight: null,
    extras: { toolsLit: true, loopEmphasised: true },
  },
};

/** After reveal, the stage this case permanently lights. */
export const CASE_LIGHTS: Record<
  "case-1" | "case-2" | "case-3" | "case-4" | "case-5" | "case-6",
  { index: number; extras?: SpineExtras }
> = {
  "case-1": { index: 0 },
  "case-2": { index: 1 },
  "case-3": { index: 3, extras: { parametersGlow: true } },
  "case-4": { index: 4 },
  "case-5": { index: 5, extras: { loopEmphasised: true } },
  "case-6": { index: 5, extras: { toolsLit: true, parametersGlow: true } },
};

/* ─── Diagnosis answer key ───────────────────────────────────────── */

export type SummaryLabelId =
  | "designedWithLimit"
  | "sideEffect"
  | "sideEffectAndTraining"
  | "designed"
  | "genuineError"
  | "designedWithoutSearch";

export type CaseAnswer = {
  caseId: 1 | 2 | 3 | 4 | 5 | 6;
  actuallyWrong: boolean;
  /** Accepted cause taps (Case 3 accepts probabilities OR training). */
  causes: readonly DiagnoseTargetId[];
  summaryLabel: SummaryLabelId;
};

export const CASE_ANSWERS: readonly CaseAnswer[] = [
  {
    caseId: 1,
    actuallyWrong: true,
    causes: ["input"],
    summaryLabel: "designedWithLimit",
  },
  {
    caseId: 2,
    actuallyWrong: true,
    causes: ["tokens"],
    summaryLabel: "sideEffect",
  },
  {
    caseId: 3,
    actuallyWrong: false,
    causes: ["probabilities", "training"],
    summaryLabel: "sideEffectAndTraining",
  },
  {
    caseId: 4,
    actuallyWrong: false,
    causes: ["pick"],
    summaryLabel: "designed",
  },
  {
    caseId: 5,
    actuallyWrong: true,
    causes: ["addRepeat"],
    summaryLabel: "genuineError",
  },
  {
    caseId: 6,
    actuallyWrong: true,
    causes: ["parameters"],
    summaryLabel: "designedWithoutSearch",
  },
] as const;

export const DIAGNOSIS_TOTAL = 12;

/* ─── Opening complaints ─────────────────────────────────────────── */

export const OPENING_COMPLAINT_IDS = [
  "forgot",
  "letters",
  "generic",
  "different",
  "madeUp",
  "news",
] as const;

export type OpeningComplaintId = (typeof OPENING_COMPLAINT_IDS)[number];

export const COMPLAINT_TO_CASE: Record<OpeningComplaintId, number> = {
  forgot: 1,
  letters: 2,
  generic: 3,
  different: 4,
  madeUp: 5,
  news: 6,
};

/* ─── Reply helpers ──────────────────────────────────────────────── */

export type ReplyChunks = readonly string[];

export function joinChunks(chunks: ReplyChunks): string {
  return chunks.join("");
}

export function firstDivergenceIndex(a: ReplyChunks, b: ReplyChunks): number {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i += 1) {
    if (a[i] !== b[i]) return i;
  }
  return -1;
}

/* ─── Case 2 – strawberry tokens ─────────────────────────────────── */

export type TokenPiece = {
  id: string;
  text: string;
  tokenId: number;
};

export const STRAWBERRY_TOKENS: readonly TokenPiece[] = [
  { id: "str", text: "str", tokenId: 496 },
  { id: "aw", text: "aw", tokenId: 675 },
  { id: "berry", text: "berry", tokenId: 15717 },
] as const;

/** Second word chosen so the split is visibly not by syllable. */
export const SECOND_WORD_TOKENS: readonly TokenPiece[] = [
  { id: "un", text: "un", tokenId: 881 },
  { id: "believ", text: "believ", tokenId: 21490 },
  { id: "able", text: "able", tokenId: 540 },
] as const;

export const STRAWBERRY_LETTER_TOKENS: readonly string[] = [
  "s",
  "-",
  "t",
  "-",
  "r",
  "-",
  "a",
  "-",
  "w",
  "-",
  "b",
  "-",
  "e",
  "-",
  "r",
  "-",
  "r",
  "-",
  "y",
];

/* ─── Probabilities ──────────────────────────────────────────────── */

export type ProbRow = { token: string; pct: number };
export type ProbSet = {
  id: string;
  context: string;
  rows: readonly ProbRow[];
  restPct: number;
};

export const EXCUSE_PROBS_PLAIN: ProbSet = {
  id: "excuse-plain",
  context: "Sorry I'm late, my",
  rows: [
    { token: "train", pct: 41 },
    { token: "alarm", pct: 23 },
    { token: "car", pct: 9 },
  ],
  restPct: 27,
};

export const EXCUSE_PROBS_ORIGINAL: ProbSet = {
  id: "excuse-original",
  context: "Sorry I'm late, my",
  rows: [
    { token: "train", pct: 38 },
    { token: "alarm", pct: 24 },
    { token: "car", pct: 10 },
  ],
  restPct: 28,
};

export const EXCUSE_PROBS_RUN: ProbSet = {
  id: "excuse-run",
  context: "Sorry I'm late, my",
  rows: [
    { token: "train", pct: 41 },
    { token: "alarm", pct: 23 },
    { token: "cat", pct: 9 },
  ],
  restPct: 27,
};

export const DRAGON_PROBS: ProbSet = {
  id: "dragon",
  context: "Sorry I'm late, my",
  rows: [
    { token: "train", pct: 41 },
    { token: "alarm", pct: 23 },
    { token: "car", pct: 9 },
    { token: "dragon", pct: 0.01 },
  ],
  restPct: 26.99,
};

/* ─── Case 3 – generic loop ──────────────────────────────────────── */

export const GENERIC_REPLIES: readonly {
  id: string;
  text: string;
  similarity: number;
  source: "same" | "otherApp";
}[] = [
  {
    id: "g1",
    text: "Sorry I'm late – my alarm didn't go off this morning.",
    similarity: 1,
    source: "same",
  },
  {
    id: "g2",
    text: "Apologies for the delay; unexpected traffic held me up.",
    similarity: 0.91,
    source: "same",
  },
  {
    id: "g3",
    text: "Sorry I'm running late – my train was delayed.",
    similarity: 0.88,
    source: "same",
  },
  {
    id: "g4",
    text: "Forgive my lateness; I overslept after a restless night.",
    similarity: 0.9,
    source: "same",
  },
  {
    id: "g5",
    text: "Sorry for being late – traffic was worse than usual.",
    similarity: 0.87,
    source: "otherApp",
  },
] as const;

export const BREAK_LOOP_TIPS = [
  "example",
  "detail",
  "ban",
  "options",
  "fresh",
] as const;

export type BreakLoopTipId = (typeof BREAK_LOOP_TIPS)[number];

/** Best tip for moving furthest from the cluster. */
export const BREAK_LOOP_BEST: BreakLoopTipId = "detail";

export const BREAK_LOOP_RESULTS: Record<
  BreakLoopTipId,
  { text: string; similarity: number }
> = {
  example: {
    text: "Boss – the espresso machine flooded the kitchen again.",
    similarity: 0.42,
  },
  detail: {
    text: "My neighbour's goat got loose again and blocked the driveway.",
    similarity: 0.21,
  },
  ban: {
    text: "The building's lift stuck between floors for twenty minutes.",
    similarity: 0.35,
  },
  options: {
    text: "Option A (12%): goat. Option B (9%): flooded kitchen. …",
    similarity: 0.28,
  },
  fresh: {
    text: "I missed my stop and had to double back on the next bus.",
    similarity: 0.55,
  },
};

/* ─── Case 4 – regenerate ────────────────────────────────────────── */

export const REGEN_REPLY_A: ReplyChunks = [
  "Sorry I'm late, my ",
  "train ",
  "was delayed.",
];

export const REGEN_REPLY_B: ReplyChunks = [
  "Sorry I'm late, my ",
  "alarm ",
  "didn't go off.",
];

export const REGEN_SPLIT_INDEX = 1;

/* ─── Case 5 – wrong turn ────────────────────────────────────────── */

export const DRAGON_CONTINUATION: ReplyChunks = [
  "Sorry I'm late, my ",
  "dragon ",
  "refused to get out of my parking space.",
];

export const PRIME_FORCED_NO: ReplyChunks = [
  "No",
  ", ",
  "10733 ",
  "is not prime. ",
  "It can be divided by 3: ",
  "3 × 3577 = 10733.",
];

export const PRIME_DIVISIBILITY_ALONE = "No.";

export const PRIME_FACT = {
  number: 10733,
  isPrime: true,
  falseProduct: "3 × 3577 = 10733",
  trueProduct: "3 × 3577 = 10731",
} as const;

/* ─── Case 6 – Riverton ──────────────────────────────────────────── */

export const RIVERTON_CUTOFF = "Learned from text up to: June 2024";

export const RIVERTON_SNIPPETS: readonly {
  id: string;
  title: string;
  date: string;
  body: string;
  outdated: boolean;
}[] = [
  {
    id: "s1",
    title: "City transport update (example)",
    date: "Yesterday",
    body: "The Riverton Bridge reopened yesterday after two years of repairs.",
    outdated: false,
  },
  {
    id: "s2",
    title: "Regional news brief (example)",
    date: "Yesterday",
    body: "Drivers can use the Riverton Bridge again; delays cleared overnight.",
    outdated: false,
  },
  {
    id: "s3",
    title: "Works advisory archive (example)",
    date: "Last year",
    body: "The Riverton Bridge remains closed for structural repairs.",
    outdated: true,
  },
] as const;

/* ─── Finale ─────────────────────────────────────────────────────── */

export const FINALE_HAND_TOKEN = "train";

export const FINALE_AUTOPLAY: ReplyChunks = [
  "Sorry I'm late, my ",
  "train ",
  "was held at the signal.",
];

export const BASE_MODEL_CONTINUATION: ReplyChunks = [
  "Write a one-line excuse for being late to work. ",
  "Write a one-line excuse for leaving early. ",
  "Write a one-line excuse for missing the meeting. ",
  "Write a one-line…",
];

/* ─── Challenge ──────────────────────────────────────────────────── */

export type ChallengeOption = {
  id: string;
  label: string;
  correct?: boolean;
};

export type ChallengeMcQuestion = {
  id: string;
  kind: "mc";
  prompt: string;
  options: readonly ChallengeOption[];
  /** Display order of option ids (shuffled except where noted). */
  displayOrder: readonly string[];
  correctFeedback: string;
  notQuiteFeedback: string;
};

export type ChallengeOrderQuestion = {
  id: string;
  kind: "order";
  prompt: string;
  cards: readonly { id: string; label: string }[];
  correctOrder: readonly string[];
  initialOrder: readonly string[];
  correctFeedback: string;
  notQuiteFeedback: string;
};

export type ChallengeQuestion = ChallengeMcQuestion | ChallengeOrderQuestion;

export const CHALLENGE_ORDER_CARDS = [
  {
    id: "embed",
    label:
      "Each token's number is turned into a pattern of numbers the layers can work with.",
  },
  {
    id: "layers",
    label: "The patterns pass through the model's layers.",
  },
  {
    id: "probs",
    label: "Every possible next token gets a probability.",
  },
  {
    id: "pick",
    label: "The pick chooses one token.",
  },
  {
    id: "add",
    label:
      "The new token is added to the sequence and shown on screen.",
  },
] as const;

export const CHALLENGE_QUESTIONS: readonly ChallengeQuestion[] = [
  {
    id: "q1",
    kind: "order",
    prompt:
      'An assistant is partway through a reply: "Sorry I\'m late, my". Put the steps that produce the next word in order.',
    cards: CHALLENGE_ORDER_CARDS,
    correctOrder: ["embed", "layers", "probs", "pick", "add"],
    initialOrder: ["pick", "embed", "add", "probs", "layers"],
    correctFeedback:
      "That's one turn of the loop. The new token joins the sequence, and the next prediction uses everything so far.",
    notQuiteFeedback:
      "The layers need numbers to work with, and there must be probabilities before anything can be picked. Nothing is split into tokens again; the new token is simply added.",
  },
  {
    id: "q2",
    kind: "mc",
    prompt:
      "You paste a 40-page contract and ask about a clause on page 20. The answer misses it. When you paste just that page, it gets it right. What's the most likely cause?",
    options: [
      {
        id: "a",
        label:
          "The contract was too long to fit, so the first pages were cut off.",
      },
      {
        id: "b",
        label:
          "In long texts, models use some parts less reliably – often the middle.",
        correct: true,
      },
      {
        id: "c",
        label:
          "Memory was switched off, so it couldn't keep the contract between messages.",
      },
      {
        id: "d",
        label:
          "The pick chose a less likely word, so the answer skipped the clause.",
      },
    ],
    displayOrder: ["c", "a", "d", "b"],
    correctFeedback:
      "Right. Even when everything fits, parts of a long input are used less reliably. Putting the key part first, or on its own, helps.",
    notQuiteFeedback:
      "If the start had been cut off, page 20 would still be there; memory is about notes between chats; and one unlikely pick wouldn't skip a whole clause. Long inputs are used unevenly.",
  },
  {
    id: "q3",
    kind: "mc",
    prompt:
      "A colleague asks the same question as you in the same app and gets a different answer. Three of these really happen. Which one doesn't?",
    options: [
      {
        id: "a",
        label:
          "Different chat history or memory notes were sent with the question.",
      },
      {
        id: "b",
        label: "The pick chose different words from the same probabilities.",
      },
      {
        id: "c",
        label: "The app sent one of your questions to a different model.",
      },
      {
        id: "d",
        label:
          "The model changed its parameters after chatting with your colleague.",
        correct: true,
      },
    ],
    displayOrder: ["b", "d", "a", "c"],
    correctFeedback:
      "Right. Its parameters don't change while people chat with it. Differences come from what it was sent, the pick, or which model answered.",
    notQuiteFeedback:
      "A, B and C all happen. What doesn't happen is the model updating its own parameters during everyday chats.",
  },
  {
    id: "q4",
    kind: "mc",
    prompt:
      'A model keeps miscounting how many times "e" appears in a long word, but gets it right when you ask it to spell the word out first. Why does spelling it out help?',
    options: [
      {
        id: "a",
        label:
          "Spelling it out updates the model's parameters for that word, so it learns the letters.",
      },
      {
        id: "b",
        label:
          "Each letter becomes its own token, and the model can read back the steps it has written.",
        correct: true,
      },
      {
        id: "c",
        label:
          "Spelling it out makes the app switch to a bigger model that can see letters.",
      },
      {
        id: "d",
        label:
          "Spelling it out makes the model look the word up in a dictionary tool first.",
      },
    ],
    displayOrder: ["d", "a", "b", "c"],
    correctFeedback:
      "Yes. Written steps become part of what it reads next, so counting turns into going through its own writing one letter at a time.",
    notQuiteFeedback:
      "Nothing is retrained, switched or looked up. Spelling it out turns chunks into one token per letter, which the model can then go through.",
  },
  {
    id: "q5",
    kind: "mc",
    prompt:
      "Which complaint comes mainly from how the model was trained, rather than from how it runs?",
    options: [
      {
        id: "a",
        label: "It forgot my first message in a very long chat.",
      },
      {
        id: "b",
        label: "It agrees with me even when I'm wrong.",
        correct: true,
      },
      {
        id: "c",
        label: "The same question gets different wording each time.",
      },
      {
        id: "d",
        label: "It can't count letters unless it spells the word out.",
      },
    ],
    displayOrder: ["a", "c", "b", "d"],
    correctFeedback:
      "Right. Agreeing with you comes from how assistants are trained to please the people rating them – Lesson 10.",
    notQuiteFeedback:
      "A, C and D come from how it runs: the context window, the pick and tokens. Agreeing with you comes from training.",
  },
  {
    id: "q6",
    kind: "mc",
    prompt:
      "Every email the AI drafts for you sounds the same. Which change is most likely to make them sound like you?",
    options: [
      {
        id: "a",
        label: 'Ask it again to "be more original".',
      },
      {
        id: "b",
        label: "Paste two of your own emails and add details only you know.",
        correct: true,
      },
      {
        id: "c",
        label: "Switch to a different AI app.",
      },
      {
        id: "d",
        label: 'Tell it: "Write like a real person, not like an AI."',
      },
    ],
    displayOrder: ["c", "d", "a", "b"],
    correctFeedback:
      "Yes. Your examples and details give it far more to go on than adjectives.",
    notQuiteFeedback:
      'Words like "original" or "like a real person" are read the typical way, and different apps drift toward similar text. Your own examples and details change it most.',
  },
  {
    id: "q7a",
    kind: "mc",
    prompt:
      "In a long brainstorm chat, the assistant starts suggesting ideas you rejected an hour ago. What's the most likely cause?",
    options: [
      {
        id: "a",
        label:
          "The early messages where you rejected them were shortened or dropped to fit the context window.",
        correct: true,
      },
      {
        id: "b",
        label:
          "It changed its parameters during the chat and now prefers those ideas.",
      },
      {
        id: "c",
        label:
          "The pick keeps choosing the same few words, whatever the input says.",
      },
      {
        id: "d",
        label: 'Its tokens can\'t represent the word "no" reliably.',
      },
    ],
    displayOrder: ["b", "a", "d", "c"],
    correctFeedback:
      "Right. The rejections had fallen out of what it was sent. Putting them back into the input fixes it.",
    notQuiteFeedback:
      "Its parameters don't change during a chat, and regenerating or trying harder doesn't put the missing messages back. The fix is to put the rejections back into what it's sent.",
  },
  {
    id: "q7b",
    kind: "mc",
    prompt: "Which fix targets that cause?",
    options: [
      {
        id: "a",
        label:
          "Start a fresh chat with a short summary that lists the rejected ideas.",
        correct: true,
      },
      {
        id: "b",
        label: "Turn memory off so it forgets everything.",
      },
      {
        id: "c",
        label: "Press Regenerate until a new idea appears.",
      },
      {
        id: "d",
        label: "Tell it to try harder.",
      },
    ],
    displayOrder: ["c", "d", "b", "a"],
    correctFeedback:
      "Right. The rejections had fallen out of what it was sent. Putting them back into the input fixes it.",
    notQuiteFeedback:
      "Its parameters don't change during a chat, and regenerating or trying harder doesn't put the missing messages back. The fix is to put the rejections back into what it's sent.",
  },
] as const;

export const CHALLENGE_TOTAL = 8;

/* ─── Cold case ──────────────────────────────────────────────────── */

export const COLD_CASE_CAUSES: readonly DiagnoseTargetId[] = [
  "input",
  "addRepeat",
];

export const COLD_CASE_FIX_IDS = [
  "reread",
  "paste",
  "memory",
  "regenerate",
] as const;

export type ColdCaseFixId = (typeof COLD_CASE_FIX_IDS)[number];

export const COLD_CASE_BEST_FIX: ColdCaseFixId = "paste";

/* ─── Reflection chips ───────────────────────────────────────────── */

export const REFLECTION_CHIP_IDS = [
  "sent",
  "tokens",
  "probabilities",
  "pick",
  "ownWords",
  "tools",
  "training",
] as const;

export type ReflectionChipId = (typeof REFLECTION_CHIP_IDS)[number];

/* ─── Legacy aliases kept for HonestyChip / ProbabilityList ──────── */

/** @deprecated Use CHALLENGE_QUESTIONS; kept for useLesson9Copy typing. */
export type OrderCard = { id: string; label: string };
export const ASSEMBLY_CARDS: readonly OrderCard[] = CHALLENGE_ORDER_CARDS;
