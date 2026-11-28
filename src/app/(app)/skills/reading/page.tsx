import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Reading" };

export default function ReadingPage() {
  return (
    <ComingSoon
      icon="📖"
      title="Reading"
      description={`Read short stories in Vietnamese and answer questions about them. Each activity you finish earns 30\u00a0XP.`}
      back={{ href: "/skills", label: "Back to Skills" }}
    />
  );
}
