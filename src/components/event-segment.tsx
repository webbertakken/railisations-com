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
};

/**
 * One contiguous run of events on the copper spine. Multiple segments
 * appear on the page when lessons sit between events in the source
 * data; each segment renders its own spine so the breaks are visible.
 */
export function EventSegment({ events, startIndex }: EventSegmentProps) {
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

  return (
    <div
      data-testid="event-segment"
      className="relative flex w-full justify-center"
    >
      {/* Desktop spine */}
      <animated.div
        style={{ ...spine, transformOrigin: "top center" }}
        aria-hidden
        className="copper-spine absolute top-0 bottom-0 left-1/2 z-0 hidden -translate-x-1/2 rounded-full md:block"
      />
      {/* Mobile spine */}
      <animated.div
        style={{ ...spine, transformOrigin: "top center" }}
        aria-hidden
        className="copper-spine absolute top-0 bottom-0 left-[8px] z-0 rounded-full md:hidden"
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
