"use client";

import type { EventEntry, LessonEntry, TimelineEntry } from "@/data/lessons";
import { lessons } from "@/data/lessons";
import { EventSegment } from "./event-segment";
import { LessonsGrid } from "./lessons-grid";
import { SuggestionPrompt } from "./suggestion-prompt";

// Placeholder entries (empty title) are filtered out so the page only
// ever paints populated content.
const visibleEntries: ReadonlyArray<TimelineEntry> = lessons.filter(
  (entry) => entry.title.length > 0,
);

type EventBlock = {
  type: "event";
  items: ReadonlyArray<EventEntry>;
  startIndex: number;
  /**
   * Fade the spine at the top of this segment. Triggered when a
   * lessons cluster sits above, or when this is the very first
   * segment on the page (so the spine emerges from the editorial
   * intro instead of starting with a hard edge).
   */
  fadeTop: boolean;
  /**
   * Fade the spine at the bottom of this segment. Triggered when a
   * lessons cluster follows directly, or when this is the final
   * segment on the page (so the spine dissolves into the editorial
   * 'Have a lesson worth adding?' epilogue).
   */
  fadeBottom: boolean;
};
type LessonBlock = {
  type: "lesson";
  items: ReadonlyArray<LessonEntry>;
  startOrdinal: number;
  showHub: boolean;
};
type Block = EventBlock | LessonBlock;

/**
 * Walk the entry list in source order, bucket each maximal run of the
 * same type, and pre-compute the cumulative ordinals each block needs
 * (event index for the zigzag/active-node, 1-based ordinal for the
 * hex labels). This is what lets the operator break the timeline
 * visually (events → lessons → events → ...) just by arranging
 * entries in `lessons.ts`. Computed up-front so the renderer never
 * needs to mutate state during the render pass.
 */
function planBlocks(entries: ReadonlyArray<TimelineEntry>): ReadonlyArray<Block> {
  const blocks: Block[] = [];
  let eventCount = 0;
  let lessonCount = 0;
  let lessonClusters = 0;

  // First pass: group by maximal same-type runs.
  const runs: Array<{ type: "event" | "lesson"; items: TimelineEntry[] }> = [];
  for (const entry of entries) {
    const last = runs[runs.length - 1];
    if (last && last.type === entry.type) {
      last.items.push(entry);
    } else {
      runs.push({ type: entry.type, items: [entry] });
    }
  }

  // Second pass: assign ordinals + neighbour-aware fade flags.
  for (let i = 0; i < runs.length; i++) {
    const run = runs[i]!;
    if (run.type === "event") {
      const items = run.items as EventEntry[];
      // Fade an edge when a lessons cluster sits on the other side -
      // that's the cue the spine is dissolving into / re-emerging
      // from a hub. The very first event run also fades at its top
      // (emerging from the editorial intro) and the last run fades
      // at its bottom (into the SuggestionPrompt epilogue), so the
      // timeline never starts or ends with a hard edge.
      const isFirstRun = i === 0;
      const isLastRun = i === runs.length - 1;
      const prevIsLesson = i > 0 && runs[i - 1]!.type === "lesson";
      const nextIsLesson =
        i < runs.length - 1 && runs[i + 1]!.type === "lesson";
      const fadeTop = prevIsLesson || isFirstRun;
      const fadeBottom = nextIsLesson || isLastRun;
      blocks.push({
        type: "event",
        items,
        startIndex: eventCount,
        fadeTop,
        fadeBottom,
      });
      eventCount += items.length;
    } else {
      const items = run.items as LessonEntry[];
      blocks.push({
        type: "lesson",
        items,
        startOrdinal: lessonCount + 1,
        showHub: lessonClusters === 0,
      });
      lessonCount += items.length;
      lessonClusters += 1;
    }
  }
  return blocks;
}

const blocks = planBlocks(visibleEntries);

export function Timeline() {
  return (
    <section
      aria-labelledby="lessons-heading"
      className="mx-auto flex w-full max-w-[1280px] flex-grow flex-col items-center px-margin-mobile md:px-margin-desktop py-12 md:py-20"
    >
      <h2 className="text-2xl text-primary pb-2" id="lessons-heading">
        Instead of <em className="text-primary-fixed">AI learning curve</em>, we may be more
        specific by saying <em className="text-primary-fixed">these key lessons</em>.
      </h2>
      <p>
        Railisations are about making explicit, the key lessons about AI that help unlock more
        competence in ourselves and in our agents.
      </p>
      <div className="pb-16" />

      {blocks.map((block, idx) =>
        block.type === "event" ? (
          <EventSegment
            key={`events-${idx}`}
            events={block.items}
            startIndex={block.startIndex}
            fadeTop={block.fadeTop}
            fadeBottom={block.fadeBottom}
          />
        ) : (
          <LessonsGrid
            key={`lessons-${idx}`}
            lessons={block.items}
            startOrdinal={block.startOrdinal}
            showHub={block.showHub}
          />
        ),
      )}

      <SuggestionPrompt />
    </section>
  );
}
