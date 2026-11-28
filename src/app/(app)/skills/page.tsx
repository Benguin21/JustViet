import type { Metadata } from "next";
import { SkillsScreen } from "@/components/skills/SkillsScreen";

export const metadata: Metadata = {
  title: "Skills",
  description: "Practice reading, writing and listening in Vietnamese.",
};

export default function SkillsPage() {
  return <SkillsScreen />;
}
