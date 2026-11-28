/**
 * The Skills tab: its three skills and what its "Today's goal" box shows. Pure, so the goal states
 * are unit tested; the data comes from the XP ledger (useSkillsGoal), the same records Home reads,
 * so the two never disagree about whether the Skills goal is reached or Rồng Con has been fed.
 */
import { goalBonus, type GoalSettings } from "@/lib/companion/goals";
import type { SkillKind } from "@/lib/xp/events";
import { effectiveTargets, isClaimed, type DayRecord } from "@/lib/xp/plan";

export interface SkillDef {
  kind: SkillKind;
  href: string;
  label: string;
  description: string;
  /** The icon's circle and stroke colours, from the same palette as Home's section cards. */
  tint: string;
  ink: string;
  /** One SVG path on a 24×24 grid, drawn as an outline like Home's icons. */
  icon: string;
  strokeWidth: number;
}

export const SKILLS: readonly SkillDef[] = [
  {
    kind: "skills.reading",
    href: "/skills/reading",
    label: "Reading",
    description: "Read short stories and answer questions",
    tint: "#ffe0da",
    ink: "#b53722",
    // An open book: arched pages on a spine, with a stacked-page edge below. A thinner line than
    // the other icons, so the two bottom lines stay apart at card size.
    icon: "M12 6C10 4.5 6.2 4.3 3.3 4.8Q2.5 4.9 2.5 5.8V18Q2.5 18.9 3.4 18.8C6.2 18.5 9.8 18.7 12 19.8C14.2 18.7 17.8 18.5 20.6 18.8Q21.5 18.9 21.5 18V5.8Q21.5 4.9 20.7 4.8C17.8 4.3 14 4.5 12 6z M12 6V16.3 M2.5 15.5C5.6 15 9.6 15.2 12 16.3C14.4 15.2 18.4 15 21.5 15.5",
    strokeWidth: 1.75,
  },
  {
    kind: "skills.writing",
    href: "/skills/writing",
    label: "Writing",
    description: "Write words and sentences with tone marks",
    tint: "#e6f2ea",
    ink: "#2f6b55",
    // A page of writing with a pen across its corner.
    icon: "M13 21H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h9l4 4v4 M15 3v4h4 M8 9h7 M8 13h5 M8 17h3 M14.5 21.5l.7-2.8l5-5a1.4 1.4 0 0 1 2 2l-5 5z",
    strokeWidth: 2,
  },
  {
    kind: "skills.listening",
    href: "/skills/listening",
    label: "Listening",
    description: "Listen to native speakers and pick what you hear",
    tint: "#fdf0cf",
    ink: "#8a5a12",
    icon: "M4 14v-2a8 8 0 0 1 16 0v2 M4 14h3v6H5a1 1 0 0 1-1-1z M20 14h-3v6h2a1 1 0 0 0 1-1z",
    strokeWidth: 2,
  },
];

export type SkillsGoalStatus =
  | { state: "off" }
  | {
      state: "going" | "reached" | "fed";
      /** Activities finished today, and today's target (the locked one once the goal is active). */
      done: number;
      target: number;
      /** The bonus XP feeding Rồng Con pays for this target. */
      bonus: number;
    };

/**
 * Today's Skills goal. Off as soon as it's switched off in Goals (that applies straight away);
 * otherwise measured against today's target, which stays locked once the goal is active today.
 * "fed" means the goal's bonus has been claimed on Home.
 */
export function skillsGoalStatus(settings: GoalSettings, day: DayRecord): SkillsGoalStatus {
  if (!settings.enabled.skills) return { state: "off" };
  const target = effectiveTargets(settings, day).skills;
  const done = day.done.skills;
  const state = isClaimed(day, "skills") ? "fed" : done >= target ? "reached" : "going";
  return { state, done, target, bonus: goalBonus("skills", target) };
}

/** "1 of 2 activities done", "1 of 1 activity done". */
export function progressText(done: number, target: number): string {
  return `${Math.min(done, target)} of ${target} ${target === 1 ? "activity" : "activities"} done`;
}
