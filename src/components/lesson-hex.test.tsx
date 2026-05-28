import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LessonEntry } from "@/data/lessons";
import { LessonHex } from "./lesson-hex";

const lesson: LessonEntry = {
  type: "lesson",
  date: "1",
  icon: "ask",
  title: "Ask it!",
  desc: "Use the model to reason about software.",
};

describe("LessonHex", () => {
  it("renders the title and description supplied by the lesson", () => {
    render(<LessonHex lesson={lesson} ordinal={1} />);
    expect(screen.getByRole("heading", { name: "Ask it!" })).toBeInTheDocument();
    expect(screen.getByText(/use the model/i)).toBeInTheDocument();
  });

  it("displays the 1-based ordinal zero-padded to two digits", () => {
    render(<LessonHex lesson={lesson} ordinal={1} />);
    expect(screen.getByText("01")).toBeInTheDocument();
  });

  it("zero-pads single digits but keeps double-digit ordinals literal", () => {
    const { rerender } = render(<LessonHex lesson={lesson} ordinal={9} />);
    expect(screen.getByText("09")).toBeInTheDocument();
    rerender(<LessonHex lesson={lesson} ordinal={15} />);
    expect(screen.getByText("15")).toBeInTheDocument();
  });

  it("attaches the supplied DOM id so the search overlay can jump to it", () => {
    const { container } = render(
      <LessonHex lesson={lesson} ordinal={1} id="lesson-1" />,
    );
    const hex = container.querySelector("#lesson-1");
    expect(hex).not.toBeNull();
  });

  it("paints the hex-wrapper class so the honeycomb tiling applies", () => {
    const { container } = render(<LessonHex lesson={lesson} ordinal={1} />);
    expect(container.querySelector(".hex-wrapper")).not.toBeNull();
    expect(container.querySelector(".hex-inner")).not.toBeNull();
  });

  it("toggles data-in-view to 'true' once the intersection observer fires", () => {
    // The shared test setup makes IntersectionObserver report
    // isIntersecting=true on observe, so the hex flips immediately.
    const { container } = render(<LessonHex lesson={lesson} ordinal={1} />);
    const article = container.querySelector("article");
    expect(article).not.toBeNull();
    expect(article?.getAttribute("data-in-view")).toBe("true");
  });

  it("accepts a staggerIndex prop without changing the rendered semantics", () => {
    // The cascade delay lives inside the spring config; from the DOM
    // the only observable difference vs. the default is that the
    // component still renders the same title + ordinal.
    const { getByText } = render(
      <LessonHex lesson={lesson} ordinal={5} staggerIndex={4} />,
    );
    expect(getByText("05")).toBeInTheDocument();
    expect(getByText("Ask it!")).toBeInTheDocument();
  });

  it("renders an icon for every supported lesson icon identifier", () => {
    // Cycle through a representative set of icons; the lookup must
    // produce an svg for each so future icon additions keep the grid
    // visually consistent.
    const icons = ["ask", "diff", "compose"] as const;
    for (const icon of icons) {
      const { container, unmount } = render(
        <LessonHex
          lesson={{ ...lesson, icon }}
          ordinal={1}
        />,
      );
      expect(container.querySelector("svg")).not.toBeNull();
      unmount();
    }
  });
});
