import type { Metadata } from "next";
import { ShopView } from "@/components/shop/ShopView";

export const metadata: Metadata = { title: "探索 MONTARA 完整系列" };

export default function ShopPage() {
  return <ShopView category="all" />;
}
