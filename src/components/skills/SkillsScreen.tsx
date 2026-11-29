"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { TIER_PILL } from "@/components/goals/GoalCard";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { goalTier } from "@/lib/companion/goals";
import { SKILLS, progressText, type SkillDef, type SkillsGoalStatus } from "@/lib/skills/skills";
import { useSkillsGoal } from "@/lib/skills/useSkillsGoal";
import "@/components/companion/companion.css";

const css = (o: Record<string, string | number>) => o as CSSProperties;

// The page wrapper, heading and cards copy Home's "Let's học!" section (HomeView.tsx, generated
// from the design board), and the cards use its .nav-card styles, so they look exactly alike.
const ROOT = css({ flex: "1 0 auto", display: "flex", flexDirection: "column", background: "#fffaf1", color: "#4a2f22", fontFamily: "var(--font-body), sans-serif", lineHeight: "normal" });
const MAIN = css({ width: "100%", maxWidth: "1080px", margin: "0 auto", padding: "28px 20px 56px", display: "flex", flexDirection: "column", gap: "20px" });
const BOX = css({ background: "#ffffff", border: "2px solid #f3dcc8", borderRadius: "24px", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "10px" });
const LINE = css({ fontSize: "14px", lineHeight: "20px", fontWeight: "800", color: "#6b4a38" });
const LINK = css({ color: "#2f6b55", textDecoration: "underline", textUnderlineOffset: "3px" });
// "Rồng Con is fed", the small green pill beside the count once the goal's bonus is claimed.
const FED_PILL =
  "inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e6f2ea] px-2.5 py-0.5 text-xs leading-5 font-extrabold tracking-wide text-[#2f6b55] ring-1 ring-[#4f9a78]/50";
// Feed Rồng Con: a raised Button the size of that pill, in the progress bar's green and normal
// case. The text colour is forced because companion.css colours every link in .jv-root, and its
// unlayered rule beats Tailwind's utilities.
const FEED_BUTTON =
  "!rounded-full !px-3 !py-0.5 !text-sm !leading-5 !normal-case !tracking-normal !border-b-2 active:!border-b !border-[#2f6b55] !bg-[#4f9a78] !text-white hover:!bg-[#5aa985] hover:!text-white active:!bg-[#4f9a78]";

/** The Skills tab: today's Skills goal, then Reading, Writing and Listening. */
export function SkillsScreen() {
  const { status, error, retry } = useSkillsGoal();
  return (
    <div className="jv-root" style={ROOT}>
      <main style={MAIN}>
        <header>
          <h1 style={css({ margin: "0", fontFamily: "var(--font-heading), sans-serif", fontSize: "24px", lineHeight: "30px", fontWeight: "800" })}>Skills</h1>
          <p style={css({ margin: "4px 0 0", fontSize: "15px", lineHeight: "22px", fontWeight: "600", color: "#6b4a38" })}>
            Pick a skill to practice. Each one counts toward today’s Skills goal.
          </p>
        </header>

        <GoalBox status={status} error={error} retry={retry} />

        <div style={css({ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "16px" })}>
          {SKILLS.map((s) => (
            <SkillCard key={s.kind} skill={s} />
          ))}
        </div>
      </main>
    </div>
  );
}

function GoalBox({ status, error, retry }: { status: SkillsGoalStatus | null; error: string | null; retry: () => void }) {
  const on = status && status.state !== "off" ? status : null;
  return (
    <section aria-labelledby="skills-goal-title" aria-busy={!status && !error} style={BOX} data-testid="skills-goal">
      <div style={css({ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" })}>
        <h2 id="skills-goal-title" style={css({ margin: "0", fontFamily: "var(--font-heading), sans-serif", fontSize: "18px", lineHeight: "24px", fontWeight: "800" })}>
          Today’s goal
        </h2>
        {on && (
          <span
            className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs leading-5 font-extrabold tracking-wide ${TIER_PILL[goalTier("skills", on.target).name]}`}
            data-testid="skills-goal-bonus"
          >
            +{on.bonus} XP
          </span>
        )}
      </div>

      {error ? (
        <div style={css({ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" })}>
          <span style={css({ ...LINE, color: "#d8452f" })}>{error}</span>
          <Button variant="outline" size="sm" fullWidth={false} onClick={retry}>
            Try again
          </Button>
        </div>
      ) : !status ? (
        <ProgressBar done={0} target={1} />
      ) : status.state === "off" ? (
        <span style={LINE}>
          Your Skills goal is off.{" "}
          <Link href="/goals" style={LINK}>
            Set one in Goals
          </Link>
        </span>
      ) : (
        <>
          <ProgressBar done={status.done} target={status.target} />
          <div style={css({ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" })}>
            <span style={LINE}>{progressText(status.done, status.target)}</span>
            {status.state === "reached" ? (
              <ButtonLink href="/home" size="sm" className={FEED_BUTTON}>
                Feed Rồng Con
              </ButtonLink>
            ) : status.state === "fed" ? (
              <span className={FED_PILL}>
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Rồng Con is fed
              </span>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}

function ProgressBar({ done, target }: { done: number; target: number }) {
  const shown = Math.min(done, target);
  return (
    <div
      role="progressbar"
      aria-label="Today’s Skills goal"
      aria-valuemin={0}
      aria-valuemax={target}
      aria-valuenow={shown}
      style={css({ height: "12px", borderRadius: "9999px", background: "#f3e6da", overflow: "hidden" })}
    >
      <div style={css({ height: "100%", width: `${(shown / target) * 100}%`, borderRadius: "9999px", background: "#4f9a78", transition: "width .6s ease" })} />
    </div>
  );
}

function SkillCard({ skill: s }: { skill: SkillDef }) {
  return (
    <Link href={s.href} className="nav-card" style={css({ display: "flex", alignItems: "center", gap: "16px", padding: "18px 20px", borderRadius: "24px", textDecoration: "none", color: "#4a2f22", minHeight: "88px" })}>
      <span style={css({ width: "52px", height: "52px", flexShrink: "0", borderRadius: "9999px", background: s.tint, display: "flex", alignItems: "center", justifyContent: "center" })}>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
          <path d={s.icon} fill="none" stroke={s.ink} strokeWidth={s.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span style={css({ minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" })}>
        <span style={css({ fontFamily: "var(--font-heading), sans-serif", fontSize: "20px", lineHeight: "26px", fontWeight: "800" })}>{s.label}</span>
        <span style={css({ fontSize: "14px", lineHeight: "20px", fontWeight: "600", color: "#6b4a38" })}>{s.description}</span>
      </span>
    </Link>
  );
}
