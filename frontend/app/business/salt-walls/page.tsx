import type { Metadata } from "next";
import { SaltWallsView } from "@/components/business/SaltWallsView";

export const metadata: Metadata = { title: "The Architectural Light Study — MONTARA" };

export default function BusinessSaltWallsPage() {
  return <SaltWallsView />;
}
