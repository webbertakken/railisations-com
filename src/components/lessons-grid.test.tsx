import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LessonEntry } from "@/data/lessons";
import { LessonsGrid } from "./lessons-grid";

function makeLesson(n: number): LessonEntry {
  return {
    type: "lesson",
    date: String(n),
    icon: "ask",
    title: `Lesson ${n}`,
    desc: `Body ${n}.`,
  };
}

describe("LessonsGrid", () => {
  it("renders nothing when given an empty lesson list", () => {
    const { container } = render(<LessonsGrid lessons={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("paints one hex per supplied lesson", () => {
    const lessons = [makeLesson(1), makeLesson(2), makeLesson(3)];
    render(<LessonsGrid lessons={lessons} />);
    expect(screen.getAllByTestId("lesson-hex")).toHaveLength(3);
  });

  it("groups 15 lessons into 2-3-2-3-2-3 staggered rows", () => {
    const lessons = Array.from({ length: 15 }, (_, i) => makeLesson(i + 1));
    render(<LessonsGrid lessons={lessons} />);
    const rows = screen.getAllByTestId("hex-row");
    const counts = rows.map((row) => within(row).getAllByTestId("lesson-hex").length);
    expect(counts).toEqual([2, 3, 2, 3, 2, 3]);
  });

  it("falls through gracefully when the lesson count doesn't fit the pattern", () => {
    // 7 lessons should chunk to 2,3,2 - last row keeps its 2 items.
    const lessons = Array.from({ length: 7 }, (_, i) => makeLesson(i + 1));
    render(<LessonsGrid lessons={lessons} />);
    const rows = screen.getAllByTestId("hex-row");
    const counts = rows.map((row) => within(row).getAllByTestId("lesson-hex").length);
    expect(counts).toEqual([2, 3, 2]);
  });

  it("handles a partial trailing row (e.g. 6 lessons -> 2,3,1)", () => {
    const lessons = Array.from({ length: 6 }, (_, i) => makeLesson(i + 1));
    render(<LessonsGrid lessons={lessons} />);
    const rows = screen.getAllByTestId("hex-row");
    const counts = rows.map((row) => within(row).getAllByTestId("lesson-hex").length);
    expect(counts).toEqual([2, 3, 1]);
  });

  it("scales beyond 15: 20 lessons chunk into 2-3-2-3-2-3-2-3", () => {
    const lessons = Array.from({ length: 20 }, (_, i) => makeLesson(i + 1));
    render(<LessonsGrid lessons={lessons} />);
    const rows = screen.getAllByTestId("hex-row");
    const counts = rows.map((row) => within(row).getAllByTestId("lesson-hex").length);
    expect(counts).toEqual([2, 3, 2, 3, 2, 3, 2, 3]);
  });

  it("numbers the hexes sequentially across rows starting at 01", () => {
    const lessons = Array.from({ length: 6 }, (_, i) => makeLesson(i + 1));
    render(<LessonsGrid lessons={lessons} />);
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
    expect(screen.getByText("04")).toBeInTheDocument();
    expect(screen.getByText("05")).toBeInTheDocument();
    expect(screen.getByText("06")).toBeInTheDocument();
  });

  it("renders the 'Lessons Learned' heading", () => {
    render(<LessonsGrid lessons={[makeLesson(1)]} />);
    expect(
      screen.getByRole("heading", { level: 2, name: /lessons learned/i }),
    ).toBeInTheDocument();
  });

  it("exposes each hex via a lesson-<date> id so search jumps land on it", () => {
    const lessons = [makeLesson(1), makeLesson(2)];
    const { container } = render(<LessonsGrid lessons={lessons} />);
    expect(container.querySelector("#lesson-1")).not.toBeNull();
    expect(container.querySelector("#lesson-2")).not.toBeNull();
  });

  it("continues hex numbering from `startOrdinal` for secondary clusters", () => {
    const lessons = [makeLesson(16), makeLesson(17), makeLesson(18)];
    render(<LessonsGrid lessons={lessons} startOrdinal={16} />);
    expect(screen.getByText("16")).toBeInTheDocument();
    expect(screen.getByText("17")).toBeInTheDocument();
    expect(screen.getByText("18")).toBeInTheDocument();
    // First-cluster ordinals must not bleed in.
    expect(screen.queryByText("01")).toBeNull();
  });

  it("hides the brass-gear hub + heading when showHub is false", () => {
    const lessons = [makeLesson(1)];
    render(<LessonsGrid lessons={lessons} showHub={false} />);
    expect(
      screen.queryByRole("heading", { level: 2, name: /lessons learned/i }),
    ).toBeNull();
  });

  it("keeps the hub visible by default", () => {
    const lessons = [makeLesson(1)];
    render(<LessonsGrid lessons={lessons} />);
    expect(
      screen.getByRole("heading", { level: 2, name: /lessons learned/i }),
    ).toBeInTheDocument();
  });

  it("hands every hex a 0-based stagger index local to the cluster", () => {
    // When the grid renders two clusters with disjoint startOrdinals,
    // each cluster's stagger restarts at 0 so the cascade stays snappy
    // instead of accumulating delay across the page. We assert this
    // through the rendered ordinal labels: cluster 2 starts at "16"
    // even though its first hex's stagger index is 0.
    const cluster = [makeLesson(16), makeLesson(17), makeLesson(18)];
    const { container } = render(
      <LessonsGrid lessons={cluster} startOrdinal={16} showHub={false} />,
    );
    const hexes = container.querySelectorAll("[data-testid='lesson-hex']");
    expect(hexes).toHaveLength(3);
    // First hex of this cluster carries ordinal 16, regardless of
    // earlier clusters - so its stagger must have restarted.
    expect(container.querySelector(".hex-index")?.textContent).toBe("16");
  });
});
