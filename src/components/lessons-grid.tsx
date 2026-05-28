"use client";

import { Hexagon } from "lucide-react";
import type { LessonEntry } from "@/data/lessons";
import { lessonId } from "@/lib/ids";
import { LessonHex } from "./lesson-hex";

export type LessonsGridProps = {
  lessons: ReadonlyArray<LessonEntry>;
  /**
   * 1-based ordinal that maps to the first hex's index pill. Defaults
   * to 1; pass a higher value when a later cluster should continue
   * numbering from where the previous cluster left off.
   */
  startOrdinal?: number;
  /**
   * When false, the brass-gear hub + 'Lessons Learned' pill heading
   * are hidden. Used for secondary clusters that pick up after the
   * first hub - the page only needs one anchor.
   */
  showHub?: boolean;
};

const ROW_PATTERN: ReadonlyArray<number> = [2, 3];

/**
 * Splits the lessons into rows that follow the design's 2-3-2-3
 * staggered rhythm. Any leftover (e.g. 7 lessons -> 2,3,2) ends in a
 * partial row that still centers correctly.
 */
function chunkIntoRows<T>(
  items: ReadonlyArray<T>,
  sizes: ReadonlyArray<number> = ROW_PATTERN,
): ReadonlyArray<ReadonlyArray<T>> {
  if (sizes.length === 0) {
    throw new Error("chunkIntoRows: sizes must contain at least one entry");
  }
  const rows: T[][] = [];
  let i = 0;
  let rowIdx = 0;
  while (i < items.length) {
    const size = sizes[rowIdx % sizes.length]!;
    rows.push(items.slice(i, i + size));
    i += size;
    rowIdx++;
  }
  return rows;
}

export function LessonsGrid({
  lessons,
  startOrdinal = 1,
  showHub = true,
}: LessonsGridProps) {
  if (lessons.length === 0) return null;
  const rows = chunkIntoRows(lessons);
  const headingId = showHub ? "lessons-grid-heading" : undefined;

  return (
    <section
      aria-labelledby={headingId}
      aria-label={showHub ? undefined : "More lessons learned"}
      className="relative flex w-full flex-col items-center justify-center py-12 md:py-20"
    >
      {showHub ? (
        <>
          {/* Brass-gear hub: pure decoration, screen readers skip via aria-hidden. */}
          <div
            className="relative z-20 mb-10 flex items-center justify-center"
            aria-hidden
          >
            <span className="brass-gear absolute top-4 -left-12 size-16">
              <span className="gear-teeth" style={{ animationDirection: "reverse" }} />
            </span>
            <span className="brass-gear absolute -right-12 bottom-4 size-12">
              <span className="gear-teeth" style={{ animationDirection: "reverse" }} />
            </span>
            <span className="brass-gear bg-surface-container relative z-10 size-24">
              <span className="gear-teeth" />
              <Hexagon
                className="text-primary absolute z-20 size-9"
                strokeWidth={1.75}
                aria-hidden
              />
            </span>
          </div>

          <h2
            id="lessons-grid-heading"
            className="font-headline-md text-headline-md text-primary border-outline-variant bg-surface relative z-20 mb-12 rounded-full border px-8 py-2 tracking-wider uppercase shadow-lg"
          >
            Lessons Learned
          </h2>
        </>
      ) : null}

      <ol className="hex-grid-cluster relative list-none">
        {rows.map((row, rowIdx) => (
          <li
            key={`row-${rowIdx}`}
            data-testid="hex-row"
            data-row-index={rowIdx}
            className="hex-row"
          >
            {row.map((lesson, colIdx) => {
              // 0-based position within THIS cluster - drives both
              // the hex's cumulative ordinal (paired with startOrdinal)
              // and its entrance-cascade delay.
              const localOffset =
                rows.slice(0, rowIdx).reduce((sum, r) => sum + r.length, 0) +
                colIdx;
              const ordinal = startOrdinal + localOffset;
              return (
                <LessonHex
                  key={lesson.date}
                  lesson={lesson}
                  ordinal={ordinal}
                  id={lessonId(lesson.date)}
                  staggerIndex={localOffset}
                />
              );
            })}
          </li>
        ))}
      </ol>
    </section>
  );
}
