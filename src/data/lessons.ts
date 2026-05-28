/**
 * Single source of truth for everything on the home-page timeline.
 *
 * Two flavours of entry live side-by-side:
 *
 *  - `event` - a dated milestone in the public AI capability curve
 *    (Copilot launching, ChatGPT GA, etc). Rendered as a card on the
 *    copper spine.
 *  - `lesson` - an opinionated takeaway about how to learn alongside
 *    these tools. Rendered as a hexagon in the lessons grid.
 *
 * Components downstream filter by `type` to pick which view to draw.
 */

export type LessonIcon =
  | "ask"
  | "draft"
  | "context"
  | "iterate"
  | "diff"
  | "decompose"
  | "test"
  | "memory"
  | "product"
  | "growth"
  | "spend"
  | "human"
  | "specify"
  | "logs"
  | "compose";

type EntryBase = Readonly<{
  date: string;
  title: string;
  desc: string;
  resources?: Readonly<Record<string, string>>;
}>;

export type EventEntry = EntryBase & Readonly<{ type: "event" }>;

export type LessonEntry = EntryBase &
  Readonly<{
    type: "lesson";
    /** Lucide icon identifier used by the hex grid. */
    icon: LessonIcon;
  }>;

export type TimelineEntry = EventEntry | LessonEntry;

/** Back-compat alias: existing modules import `Lesson` from here. */
export type Lesson = TimelineEntry;

export const lessons: ReadonlyArray<TimelineEntry> = Object.freeze([
  {
    type: "event",
    date: "June, 2021",
    title: "Code autocompletion",
    desc: "We're able to have GitHub Copilot autocomplete our code. We may hint our intentions by writing comments first. Many experienced engineers admit generated code is often better than their own.",
  },
  {
    type: "event",
    date: "August, 2022",
    title: "Image generation",
    desc: "Midjourney, Stable Diffusion and Dall-E made stylized image generation mainstream.",
  },
  {
    type: "event",
    date: "October, 2022",
    title: "ReAct",
    desc: "Paper: ReAct: Synergizing Reasoning and Acting in Language Models.",
    resources: {
      "https://arxiv.org/abs/2210.03629": "https://arxiv.org/abs/2210.03629",
    },
  },
  {
    type: "event",
    date: "November, 2022",
    title: "Conversational AI",
    desc: "With general availability of OpenAI's GPT3 through ChatGPT, we can now massively accellerate our learning on any topic, if only we open our minds to it.",
  },
  {
    type: "event",
    date: "May, 2025",
    title: "Agentic AI",
    desc: "First, researchers found that you can give a model access to tools (read, write, edit, bash). Then Anthropic opened up Claude Code, alongside Sonnet 3.7, developers got a first taste agents doing tasks for minutes a time; creating and modifying files and reasoning about their code.",
  },
  {
    type: "lesson",
    date: "1",
    icon: "ask",
    title: "Ask it!",
    desc: "Without having to rely on other engineers, we're now able to ask and reason about any piece of software and architecture. We can use it to accellerate our growth.",
  },
  {
    type: "lesson",
    date: "2",
    icon: "draft",
    title: "Treat answers as drafts",
    desc: "LLMs sound certain even when they're wrong. Read every reply as a first draft to verify, never as ground truth.",
  },
  {
    type: "lesson",
    date: "3",
    icon: "context",
    title: "Context is the input",
    desc: "The reply is only as sharp as the context you provide. Curate the files, snippets, and constraints you feed in deliberately.",
  },
  {
    type: "lesson",
    date: "4",
    icon: "iterate",
    title: "Iterate, don't dictate",
    desc: "The first answer is rarely the final one. Refine the request as you learn what the model misread.",
  },
  {
    type: "lesson",
    date: "5",
    icon: "diff",
    title: "Read the diff",
    desc: "Always read what was changed before accepting it. Diffs are where silent regressions hide.",
  },
  {
    type: "lesson",
    date: "6",
    icon: "decompose",
    title: "Decompose the work",
    desc: "Small, verifiable steps beat one enormous prompt. Each step is a checkpoint you can confirm before moving on.",
  },
  {
    type: "lesson",
    date: "7",
    icon: "test",
    title: "Tests before prompts",
    desc: "Failing tests give an agent an unambiguous target. Writing them first turns vague intent into measurable success.",
  },
  {
    type: "lesson",
    date: "8",
    icon: "memory",
    title: "Externalise memory",
    desc: "Push state into files, tickets, and repos. Sessions end; durable artefacts persist and keep the loop honest.",
  },
  {
    type: "lesson",
    date: "9",
    icon: "product",
    title: "Prompts are products",
    desc: "Recurring tasks deserve reusable, reviewed prompts. Treat them as code, not as throwaway chat lines.",
  },
  {
    type: "lesson",
    date: "10",
    icon: "growth",
    title: "Capability inflates fast",
    desc: "Yesterday's limits do not apply today. Revisit every \"models can't do X\" assumption with each release.",
  },
  {
    type: "lesson",
    date: "11",
    icon: "spend",
    title: "Watch the spend",
    desc: "Tokens have a cost. Track usage per task so automation stays viable, not vanity.",
  },
  {
    type: "lesson",
    date: "12",
    icon: "human",
    title: "Humans keep the wheel",
    desc: "Reserve sign-off and risky moves for people. Autonomy without judgement is liability, not leverage.",
  },
  {
    type: "lesson",
    date: "13",
    icon: "specify",
    title: "Specify in English",
    desc: "Write the requirement before writing any code. Plain prose surfaces ambiguity that syntax hides.",
  },
  {
    type: "lesson",
    date: "14",
    icon: "logs",
    title: "Logs beat guesses",
    desc: "When an agent stalls or misfires, the logs explain more than another prompt will.",
  },
  {
    type: "lesson",
    date: "15",
    icon: "compose",
    title: "Compose specialists",
    desc: "Chain small, focused agents over asking one model to juggle everything. Specialisation scales.",
  },
  // Second event segment - the timeline picks back up after the
  // first lessons cluster.
  {
    type: "event",
    date: "October, 2025",
    title: "Model context protocol",
    desc: "Anthropic published MCP and the ecosystem rallied around a shared way for agents to plug into tools, files, and live data sources.",
  },
  {
    type: "event",
    date: "January, 2026",
    title: "Voice-native agents",
    desc: "Real-time multimodal models turned voice into a first-class agent surface; conversations no longer waited for keystrokes.",
  },
  {
    type: "event",
    date: "March, 2026",
    title: "Agent-first operating systems",
    desc: "Devices shipped with agentic shells: long-running tasks, scheduled goals, and permissioned tool use baked into the OS.",
  },
  // Second lessons cluster.
  {
    type: "lesson",
    date: "16",
    icon: "ask",
    title: "Embrace nondeterminism",
    desc: "The same prompt may produce different answers. Design for variance instead of expecting one fixed output.",
  },
  {
    type: "lesson",
    date: "17",
    icon: "iterate",
    title: "Cheap experiments win",
    desc: "The cost of trying just dropped. Run small experiments first; let evidence pick the path.",
  },
  {
    type: "lesson",
    date: "18",
    icon: "specify",
    title: "Cite your sources",
    desc: "Confirm every concrete claim against a primary source. Plausible prose is not proof.",
  },
  {
    type: "lesson",
    date: "19",
    icon: "decompose",
    title: "Patience pays",
    desc: "Some prompts converge over a few rounds. Refine before you give up - the next turn is often the breakthrough.",
  },
  {
    type: "lesson",
    date: "20",
    icon: "product",
    title: "Share the recipe",
    desc: "Publish what works for others. The field compounds when the wins are written down, not hoarded.",
  },
  // Third event segment - the timeline keeps going after the second
  // lessons cluster.
  {
    type: "event",
    date: "June, 2026",
    title: "Persistent memory",
    desc: "Frontier models gained native long-term memory; assistants began to remember projects, preferences, and prior conclusions across sessions.",
  },
  {
    type: "event",
    date: "September, 2026",
    title: "Coding-first models",
    desc: "Specialised software-engineering models took over the IDE: code-aware planning, in-repo refactors, and self-verifying diffs as defaults.",
  },
] as const satisfies ReadonlyArray<TimelineEntry>);
