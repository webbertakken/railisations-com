import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { lessons } from "@/data/lessons";
import { Timeline } from "./timeline";

const events = lessons.filter((l) => l.type === "event" && l.title.length > 0);
const lessonsOnly = lessons.filter((l) => l.type === "lesson" && l.title.length > 0);

// React's renderToString escapes apostrophes / quotes to HTML
// entities, so we normalise before substring-comparing titles.
const escapeForHtml = (s: string) =>
  s.replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

describe("Timeline", () => {
  it("renders one card per event (mobile + desktop variants) plus one article per hex", () => {
    const { container } = render(<Timeline />);
    const articles = container.querySelectorAll("article");
    expect(articles.length).toBe(events.length * 2 + lessonsOnly.length);
  });

  it("paints a copper spine pair per event segment", () => {
    const { container } = render(<Timeline />);
    const segments = container.querySelectorAll("[data-testid='event-segment']");
    // The current data has 3 event runs interleaved with 2 lessons clusters.
    expect(segments.length).toBeGreaterThanOrEqual(1);
    const spines = container.querySelectorAll(".copper-spine");
    expect(spines.length).toBe(segments.length * 2);
  });

  it("renders every event title in source order", () => {
    const { container } = render(<Timeline />);
    const titles = Array.from(
      container.querySelectorAll(".timeline-row article h3"),
    )
      .map((h) => h.textContent)
      .filter((_, i) => i % 2 === 0);
    expect(titles).toEqual(events.map((l) => l.title));
  });

  it("renders every lesson in a hexagon (across clusters)", () => {
    render(<Timeline />);
    const hexes = screen.getAllByTestId("lesson-hex");
    expect(hexes).toHaveLength(lessonsOnly.length);
  });

  it("interleaves event segments and lessons grids in source order", () => {
    const { container } = render(<Timeline />);
    // Collect any segment / grid in DOM order.
    const blocks = Array.from(
      container.querySelectorAll(
        "[data-testid='event-segment'], section[aria-labelledby='lessons-grid-heading'], section[aria-label='More lessons learned']",
      ),
    );
    // Source data should yield events, lessons, events, lessons, events
    // (5 blocks). At minimum we expect alternation - never two
    // event-segment elements back-to-back.
    for (let i = 1; i < blocks.length; i++) {
      const prevIsEvent = blocks[i - 1]?.getAttribute("data-testid") === "event-segment";
      const currIsEvent = blocks[i]?.getAttribute("data-testid") === "event-segment";
      expect(prevIsEvent && currIsEvent).toBe(false);
    }
  });

  it("fades event segments into adjacent lessons clusters and the epilogue", () => {
    const { container } = render(<Timeline />);
    const segments = Array.from(
      container.querySelectorAll("[data-testid='event-segment']"),
    );
    expect(segments.length).toBeGreaterThanOrEqual(2);
    // The very first segment never fades at the top - the editorial
    // intro sits above it, not a hub.
    expect(segments[0]?.getAttribute("data-fade-top")).toBe("false");
    // The very last segment always fades at the bottom so the
    // timeline dissolves into the SuggestionPrompt epilogue.
    expect(segments[segments.length - 1]?.getAttribute("data-fade-bottom")).toBe(
      "true",
    );
    // Every event segment (current data: events, lessons, events,
    // lessons, events) fades at its bottom edge - either into a
    // cluster or into the epilogue.
    for (const segment of segments) {
      expect(segment.getAttribute("data-fade-bottom")).toBe("true");
    }
    if (segments.length >= 3) {
      expect(segments[1]?.getAttribute("data-fade-top")).toBe("true");
    }
    expect(segments[segments.length - 1]?.getAttribute("data-fade-top")).toBe(
      "true",
    );
  });

  it("only renders the brass-gear 'Lessons Learned' hub once across all clusters", () => {
    render(<Timeline />);
    const headings = screen.getAllByRole("heading", {
      level: 2,
      name: /lessons learned/i,
    });
    expect(headings).toHaveLength(1);
  });

  it("numbers hexes cumulatively across clusters (01 to N)", () => {
    render(<Timeline />);
    // Lesson 1 gets '01', the last lesson gets the padded total.
    expect(screen.getByText("01")).toBeInTheDocument();
    const total = lessonsOnly.length;
    const lastLabel = total < 10 ? `0${total}` : String(total);
    expect(screen.getByText(lastLabel)).toBeInTheDocument();
  });

  it("server-renders every event title with each spine fully extended", () => {
    const html = renderToString(<Timeline />);
    for (const event of events) {
      expect(html).toContain(escapeForHtml(event.title));
    }
    expect(html).toContain("scaleY(1)");
  });

  it("server-renders every lesson title across clusters", () => {
    const html = renderToString(<Timeline />);
    for (const lesson of lessonsOnly) {
      expect(html).toContain(escapeForHtml(lesson.title));
    }
  });

  it("closes the timeline with the SuggestionPrompt epilogue", () => {
    render(<Timeline />);
    const epilogue = screen.getByRole("heading", {
      level: 3,
      name: /have a lesson worth adding/i,
    });
    expect(epilogue).toBeInTheDocument();
    // The epilogue lands AFTER the last entry in the timeline.
    const lastEntry = events[events.length - 1]!;
    const finalHeading = screen.getAllByRole("heading", {
      level: 3,
      name: lastEntry.title,
    })[0]!;
    const order = finalHeading.compareDocumentPosition(epilogue);
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
