import type { Metadata } from "next";
import { BusinessView } from "@/components/business/BusinessView";

export const metadata: Metadata = { title: "MONTARA Professional" };

export default function BusinessPage() {
  return <BusinessView />;
}
