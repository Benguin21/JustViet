import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SkillsGoalStatus } from "@/lib/skills/skills";
import { SkillsScreen } from "./SkillsScreen";

const hook = vi.hoisted(() => ({
  value: { status: null as SkillsGoalStatus | null, error: null as string | null, retry: () => {} },
}));
vi.mock("@/lib/skills/useSkillsGoal", () => ({ useSkillsGoal: () => hook.value }));

const show = (status: SkillsGoalStatus | null, error: string | null = null) => {
  hook.value = { status, error, retry: vi.fn() };
  render(<SkillsScreen />);
  return screen.getByTestId("skills-goal");
};

afterEach(() => {
  hook.value = { status: null, error: null, retry: () => {} };
});

describe("SkillsScreen", () => {
  it("links each skill card to its own page", () => {
    show({ state: "off" });
    expect(screen.getByRole("link", { name: /Reading/ }).getAttribute("href")).toBe("/skills/reading");
    expect(screen.getByRole("link", { name: /Writing/ }).getAttribute("href")).toBe("/skills/writing");
    expect(screen.getByRole("link", { name: /Listening/ }).getAttribute("href")).toBe("/skills/listening");
  });

  it("shows today's progress and the bonus as XP only, with no tier name", () => {
    const box = show({ state: "going", done: 1, target: 2, bonus: 20 });
    expect(screen.getByTestId("skills-goal-bonus").textContent).toBe("+20 XP");
    expect(box.textContent).toContain("1 of 2 activities done");
    expect(box.textContent).not.toMatch(/Small|Medium|Big/);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("1");
  });

  it("keeps the count once the goal is reached, beside a Feed Rồng Con link to Home", () => {
    const box = show({ state: "reached", done: 2, target: 2, bonus: 20 });
    expect(box.textContent).toContain("2 of 2 activities done");
    expect(box.textContent).not.toContain("Goal reached");
    expect(screen.getByRole("link", { name: "Feed Rồng Con" }).getAttribute("href")).toBe("/home");
  });

  it("says when Rồng Con has already been fed, still with the count", () => {
    const box = show({ state: "fed", done: 2, target: 2, bonus: 20 });
    expect(box.textContent).toContain("2 of 2 activities done");
    expect(box.textContent).toContain("Rồng Con is fed");
    expect(screen.queryByRole("link", { name: "Feed Rồng Con" })).toBeNull();
  });

  it("points to Goals when the Skills goal is off, with no bonus shown", () => {
    const box = show({ state: "off" });
    expect(box.textContent).toContain("Your Skills goal is off.");
    expect(screen.getByText("Set one in Goals").getAttribute("href")).toBe("/goals");
    expect(screen.queryByTestId("skills-goal-bonus")).toBeNull();
  });

  it("offers a retry when today's goal can't load", () => {
    show(null, "Couldn’t reach the server.");
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });
});
