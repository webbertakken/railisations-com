"use client";

import { animated, useSpring } from "@react-spring/web";
import {
  Bot,
  ClipboardEdit,
  Coins,
  Database,
  GitCompare,
  type LucideIcon,
  Network,
  Package,
  Repeat,
  ScrollText,
  Sparkles,
  SquarePen,
  TestTubes,
  TrendingUp,
  UserRoundCog,
  Workflow,
} from "lucide-react";
import type { LessonEntry, LessonIcon } from "@/data/lessons";
import { useInView } from "@/hooks/use-in-view";
import { useMounted } from "@/hooks/use-mounted";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * Map of opaque icon identifiers in `LessonEntry.icon` to concrete
 * lucide-react components. Centralised so the data file stays free of
 * React imports and remains tree-shake friendly.
 */
const ICONS: Readonly<Record<LessonIcon, LucideIcon>> = Object.freeze({
  ask: Sparkles,
  draft: ClipboardEdit,
  context: SquarePen,
  iterate: Repeat,
  diff: GitCompare,
  decompose: Workflow,
  test: TestTubes,
  memory: Database,
  product: Package,
  growth: TrendingUp,
  spend: Coins,
  human: UserRoundCog,
  specify: ScrollText,
  logs: Bot,
  compose: Network,
});

export type LessonHexProps = {
  lesson: LessonEntry;
  /** 1-based ordinal shown at the top of the hex (e.g. "01"). */
  ordinal: number;
  /** Stable DOM id used by deep-links / search jump-to. */
  id?: string;
  /**
   * 0-based position within the parent cluster. Used to delay this
   * hex's entrance spring so the cluster reveals as a quick cascade
   * rather than all-at-once. Defaults to 0 (no stagger).
   */
  staggerIndex?: number;
};

// Per-hex stagger step. Tight on purpose: 15 hexes finish in ~525 ms
// so the cascade reads as "snappy" rather than as a sequence the
// reader has to wait through.
const STAGGER_STEP_MS = 35;

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function LessonHex({
  lesson,
  ordinal,
  id,
  staggerIndex = 0,
}: LessonHexProps) {
  const Icon = ICONS[lesson.icon];
  const reduced = useReducedMotion();
  const mounted = useMounted();
  const animate = mounted && !reduced;
  const { ref, inView } = useInView<HTMLElement>();

  // Snappy opacity fade once the hex scrolls into view, offset by the
  // hex's position in its cluster so the grid lights up as a quick
  // cascade. Pure opacity (no slide) keeps the entrance language in
  // sync with the event timeline cards.
  const spring = useSpring({
    opacity: !animate || inView ? 1 : 0,
    delay: animate && inView ? staggerIndex * STAGGER_STEP_MS : 0,
    config: { tension: 380, friction: 26 },
    immediate: !animate,
  });

  return (
    <animated.article
      ref={ref}
      style={spring}
      id={id}
      data-testid="lesson-hex"
      data-in-view={inView ? "true" : "false"}
      className="hex-wrapper scroll-mt-28"
      aria-labelledby={id ? `${id}-title` : undefined}
    >
      <div className="hex-inner">
        <span className="hex-index" aria-hidden>
          {pad2(ordinal)}
        </span>
        <Icon
          className="text-primary mb-3 size-9"
          strokeWidth={1.75}
          aria-hidden
        />
        <h3
          id={id ? `${id}-title` : undefined}
          className="font-headline-sm text-on-surface mb-1 text-[18px] leading-tight"
        >
          {lesson.title}
        </h3>
        <p className="font-label-sm text-on-surface-variant text-[11px] leading-snug">
          {lesson.desc}
        </p>
      </div>
    </animated.article>
  );
}
