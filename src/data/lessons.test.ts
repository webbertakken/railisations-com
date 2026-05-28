import { describe, expect, it } from "vitest";
import { lessons } from "./lessons";

describe("lessons", () => {
  it("exposes a frozen readonly array", () => {
    expect(Object.isFrozen(lessons)).toBe(true);
    expect(() => {
      (lessons as unknown as Array<unknown>).push({});
    }).toThrow();
  });

  it("contains at least one populated entry", () => {
    const populated = lessons.filter((l) => l.title.length > 0);
    expect(populated.length).toBeGreaterThan(0);
  });

  it("every populated entry has a date, title, and description string", () => {
    const populated = lessons.filter((l) => l.title.length > 0);
    for (const entry of populated) {
      expect(typeof entry.date).toBe("string");
      expect(entry.date.length).toBeGreaterThan(0);
      expect(typeof entry.title).toBe("string");
      expect(typeof entry.desc).toBe("string");
      expect(entry.desc.length).toBeGreaterThan(0);
    }
  });

  it("tags every entry as either 'event' or 'lesson'", () => {
    for (const entry of lessons) {
      expect(["event", "lesson"]).toContain(entry.type);
    }
  });

  it("renders 'Ask it!' as the first lesson in the pipeline", () => {
    const firstLesson = lessons.find((l) => l.type === "lesson");
    expect(firstLesson?.title).toBe("Ask it!");
  });

  it("includes at least 15 lesson entries", () => {
    const lessonOnly = lessons.filter((l) => l.type === "lesson");
    expect(lessonOnly.length).toBeGreaterThanOrEqual(15);
  });

  it("attaches a non-empty icon identifier to every lesson", () => {
    const lessonOnly = lessons.filter((l) => l.type === "lesson");
    for (const lesson of lessonOnly) {
      expect(typeof lesson.icon).toBe("string");
      expect(lesson.icon.length).toBeGreaterThan(0);
    }
  });

  it("preserves the canonical event entries on the timeline", () => {
    const eventOnly = lessons.filter((l) => l.type === "event");
    const titles = eventOnly.map((e) => e.title);
    // The first five anchor the historical capability curve; any
    // entries appended after them are forward-looking milestones
    // verified at write time but not pinned by this test.
    expect(titles.slice(0, 5)).toEqual([
      "Code autocompletion",
      "Image generation",
      "ReAct",
      "Conversational AI",
      "Agentic AI",
    ]);
  });

  it("interleaves at least three event segments and two lesson clusters", () => {
    // Walk source order, counting maximal runs of each type. The
    // Timeline component uses the same grouping to break the visual
    // spine, so the data layout is what drives the page rhythm.
    const runs: string[] = [];
    for (const entry of lessons) {
      if (entry.title.length === 0) continue;
      if (runs[runs.length - 1] !== entry.type) runs.push(entry.type);
    }
    const eventRuns = runs.filter((r) => r === "event").length;
    const lessonRuns = runs.filter((r) => r === "lesson").length;
    expect(eventRuns).toBeGreaterThanOrEqual(3);
    expect(lessonRuns).toBeGreaterThanOrEqual(2);
  });

  it("uses unique date identifiers across all entries (for stable React keys)", () => {
    const dates = lessons.map((l) => l.date);
    const unique = new Set(dates);
    expect(unique.size).toBe(dates.length);
  });
});
