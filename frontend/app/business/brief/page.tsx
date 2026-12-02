import type { Metadata } from "next";
import { BriefView } from "@/components/business/BriefView";

export const metadata: Metadata = { title: "The Project Brief — MONTARA" };

export default function BusinessBriefPage() {
  return <BriefView />;
}
