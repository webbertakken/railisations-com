"use client";

import { animated, useSpring } from "@react-spring/web";
import type { EventEntry } from "@/data/lessons";
import { useMounted } from "@/hooks/use-mounted";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { lessonId } from "@/lib/ids";
import { TimelineRow } from "./timeline-row";

export type EventSegmentProps = {
  events: ReadonlyArray<EventEntry>;
  /** Cumulative offset so node ordering stays continuous across segments. */
  startIndex: number;
  /**
   * Fade the spine at the top edge of the segment - used when a
   * lessons cluster precedes this segment so the spine appears to
   * re-emerge from behind the hub.
   */
  fadeTop?: boolean;
  /**
   * Fade the spine at the bottom edge of the segment - used when a
   * lessons cluster follows this segment so the spine appears to
   * dissolve into the hub.
   */
  fadeBottom?: boolean;
};

function fadeClass(fadeTop: boolean, fadeBottom: boolean): string {
  if (fadeTop && fadeBottom) return "copper-spine--fade-both";
  if (fadeTop) return "copper-spine--fade-top";
  if (fadeBottom) return "copper-spine--fade-bottom";
  return "";
}

/**
 * One contiguous run of events on the copper spine. Multiple segments
 * appear on the page when lessons sit between events in the source
 * data; each segment renders its own spine so the breaks are visible.
 * The spine fades at whichever edges touch a lessons cluster so the
 * timeline appears to dissolve behind the hub, then re-emerge below.
 */
export function EventSegment({
  events,
  startIndex,
  fadeTop = false,
  fadeBottom = false,
}: EventSegmentProps) {
  const reduced = useReducedMotion();
  const mounted = useMounted();
  const animate = mounted && !reduced;
  const spine = useSpring({
    transform: "scaleY(1)",
    opacity: 1,
    from: animate ? { transform: "scaleY(0)", opacity: 0 } : undefined,
    reset: animate,
    config: { tension: 80, friction: 22 },
    immediate: !animate,
  });

  if (events.length === 0) return null;
  const fade = fadeClass(fadeTop, fadeBottom);

  return (
    <div
      data-testid="event-segment"
      data-fade-top={fadeTop ? "true" : "false"}
      data-fade-bottom={fadeBottom ? "true" : "false"}
      className="relative flex w-full justify-center"
    >
      {/* Desktop spine */}
      <animated.div
        style={{ ...spine, transformOrigin: "top center" }}
        aria-hidden
        className={`copper-spine ${fade} absolute top-0 bottom-0 left-1/2 z-0 hidden -translate-x-1/2 rounded-full md:block`.trim()}
      />
      {/* Mobile spine */}
      <animated.div
        style={{ ...spine, transformOrigin: "top center" }}
        aria-hidden
        className={`copper-spine ${fade} absolute top-0 bottom-0 left-[8px] z-0 rounded-full md:hidden`.trim()}
      />

      <ol className="relative z-10 flex w-full list-none flex-col gap-6 pt-8 pb-16 md:gap-12">
        {events.map((event, localIdx) => {
          const globalIdx = startIndex + localIdx;
          return (
            <li
              key={event.date}
              id={lessonId(event.date)}
              className="scroll-mt-28"
            >
              <TimelineRow lesson={event} index={globalIdx} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
