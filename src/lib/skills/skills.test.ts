import { describe, expect, it } from "vitest";
import { DEFAULT_GOAL_SETTINGS, type GoalSettings } from "@/lib/companion/goals";
import { ACTIVITY_XP } from "@/lib/xp/events";
import { blankDay, type DayRecord } from "@/lib/xp/plan";
import { SKILLS, progressText, skillsGoalStatus } from "./skills";

const settings = (on: boolean, skills = 2): GoalSettings => ({
  enabled: { ...DEFAULT_GOAL_SETTINGS.enabled, skills: on },
  targets: { ...DEFAULT_GOAL_SETTINGS.targets, skills },
});
const day = (over: Partial<DayRecord> = {}): DayRecord => ({ ...blankDay("2026-11-28"), ...over });

describe("the Skills tab", () => {
  it("offers Reading, Writing and Listening, each earning 30 XP and linking to its own page", () => {
    expect(SKILLS.map((s) => s.label)).toEqual(["Reading", "Writing", "Listening"]);
    expect(SKILLS.map((s) => s.href)).toEqual(["/skills/reading", "/skills/writing", "/skills/listening"]);
    for (const s of SKILLS) expect(ACTIVITY_XP[s.kind]).toBe(30);
  });

  it("shows the goal as off whenever it's switched off, even if it was active today", () => {
    expect(skillsGoalStatus(settings(false), day())).toEqual({ state: "off" });
    expect(skillsGoalStatus(settings(false), day({ targets: { skills: 2 }, done: { grammar: 0, skills: 1 } }))).toEqual({ state: "off" });
  });

  it("counts today's activities toward the target, with the bonus its tier pays", () => {
    expect(skillsGoalStatus(settings(true, 2), day({ done: { grammar: 0, skills: 1 } }))).toEqual({ state: "going", done: 1, target: 2, bonus: 20 });
    expect(skillsGoalStatus(settings(true, 1), day())).toMatchObject({ state: "going", bonus: 10 });
    expect(skillsGoalStatus(settings(true, 3), day())).toMatchObject({ bonus: 30 });
  });

  it("uses today's locked target once the goal is active today, not a newer saved one", () => {
    const s = skillsGoalStatus(settings(true, 5), day({ targets: { skills: 2 }, done: { grammar: 0, skills: 2 } }));
    expect(s).toEqual({ state: "reached", done: 2, target: 2, bonus: 20 });
  });

  it("is reached at the target, and fed once its bonus has been claimed on Home", () => {
    expect(skillsGoalStatus(settings(true, 2), day({ done: { grammar: 0, skills: 3 } }))).toMatchObject({ state: "reached" });
    const fed = day({ done: { grammar: 0, skills: 2 }, seq: { vocab: 0, grammar: 0, skills: 1 } });
    expect(skillsGoalStatus(settings(true, 2), fed)).toMatchObject({ state: "fed" });
    // Unclaimed again (an even count) is back to reached.
    const unfed = day({ done: { grammar: 0, skills: 2 }, seq: { vocab: 0, grammar: 0, skills: 2 } });
    expect(skillsGoalStatus(settings(true, 2), unfed)).toMatchObject({ state: "reached" });
  });

  it("says the progress in words, never past the target", () => {
    expect(progressText(1, 2)).toBe("1 of 2 activities done");
    expect(progressText(0, 1)).toBe("0 of 1 activity done");
    expect(progressText(4, 3)).toBe("3 of 3 activities done");
  });
});
