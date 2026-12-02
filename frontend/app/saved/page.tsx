import type { Metadata } from "next";
import { SavedView } from "@/components/saved/SavedView";

export const metadata: Metadata = { title: "我的收藏" };

export default function SavedPage() {
  return <SavedView />;
}
