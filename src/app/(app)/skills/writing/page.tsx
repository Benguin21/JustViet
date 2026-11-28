import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Writing" };

export default function WritingPage() {
  return (
    <ComingSoon
      icon="✍️"
      title="Writing"
      description={`Write Vietnamese words and sentences, tone marks and all. Each activity you finish earns 30\u00a0XP.`}
      back={{ href: "/skills", label: "Back to Skills" }}
    />
  );
}
