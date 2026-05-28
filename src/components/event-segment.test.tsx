import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { EventEntry } from "@/data/lessons";
import { EventSegment } from "./event-segment";

function makeEvent(date: string, title: string): EventEntry {
  return { type: "event", date, title, desc: `Body for ${title}.` };
}

describe("EventSegment", () => {
  it("renders nothing when given zero events", () => {
    const { container } = render(<EventSegment events={[]} startIndex={0} />);
    expect(container.firstChild).toBeNull();
  });

  it("paints a desktop + mobile copper spine for the segment", () => {
    const { container } = render(
      <EventSegment events={[makeEvent("Jan 2021", "A")]} startIndex={0} />,
    );
    const spines = container.querySelectorAll(".copper-spine");
    expect(spines.length).toBe(2);
  });

  it("uses the cumulative startIndex to keep zigzag + active node continuous", () => {
    // startIndex=2 means localIdx 0 -> index 2 (right side), 1 -> 3 (right of zigzag).
    const events = [makeEvent("A", "Alpha"), makeEvent("B", "Beta")];
    const { container } = render(<EventSegment events={events} startIndex={2} />);
    const rows = container.querySelectorAll("[data-testid='timeline-row-desktop']");
    expect(rows[0]?.getAttribute("data-side")).toBe("left"); // index 2 is even
    expect(rows[1]?.getAttribute("data-side")).toBe("right"); // index 3 is odd
  });

  it("renders one row per supplied event", () => {
    render(
      <EventSegment
        events={[makeEvent("A", "Alpha"), makeEvent("B", "Beta")]}
        startIndex={0}
      />,
    );
    const headings = screen.getAllByRole("heading", { name: /alpha/i });
    expect(headings.length).toBeGreaterThanOrEqual(1);
    const betas = screen.getAllByRole("heading", { name: /beta/i });
    expect(betas.length).toBeGreaterThanOrEqual(1);
  });

  it("anchors every event with a stable lesson-<slug> id for deep linking", () => {
    const { container } = render(
      <EventSegment events={[makeEvent("June, 2021", "Alpha")]} startIndex={0} />,
    );
    expect(container.querySelector("#lesson-june-2021")).not.toBeNull();
  });

  it("applies fade-bottom when a lessons cluster follows the segment", () => {
    const { container } = render(
      <EventSegment
        events={[makeEvent("A", "Alpha")]}
        startIndex={0}
        fadeBottom
      />,
    );
    const spines = container.querySelectorAll(".copper-spine");
    expect(spines.length).toBe(2);
    for (const spine of Array.from(spines)) {
      expect(spine.className).toContain("copper-spine--fade-bottom");
    }
  });

  it("applies fade-top when a lessons cluster precedes the segment", () => {
    const { container } = render(
      <EventSegment
        events={[makeEvent("A", "Alpha")]}
        startIndex={0}
        fadeTop
      />,
    );
    for (const spine of Array.from(container.querySelectorAll(".copper-spine"))) {
      expect(spine.className).toContain("copper-spine--fade-top");
    }
  });

  it("applies fade-both when the segment sits between two lessons clusters", () => {
    const { container } = render(
      <EventSegment
        events={[makeEvent("A", "Alpha")]}
        startIndex={0}
        fadeTop
        fadeBottom
      />,
    );
    for (const spine of Array.from(container.querySelectorAll(".copper-spine"))) {
      expect(spine.className).toContain("copper-spine--fade-both");
      // The composite class wins; the single-edge variants are absent.
      expect(spine.className).not.toMatch(/copper-spine--fade-top\b/);
      expect(spine.className).not.toMatch(/copper-spine--fade-bottom\b/);
    }
  });

  it("emits no fade modifier when neither side has a lessons cluster", () => {
    const { container } = render(
      <EventSegment events={[makeEvent("A", "Alpha")]} startIndex={0} />,
    );
    for (const spine of Array.from(container.querySelectorAll(".copper-spine"))) {
      expect(spine.className).not.toContain("copper-spine--fade-");
    }
  });
});
