import type { Metadata } from "next";
import { BusinessView } from "@/components/business/BusinessView";

export const metadata: Metadata = { title: "MONTARA OEM & Private Label" };

export default function BusinessOemPage() {
  return <BusinessView oem />;
}
