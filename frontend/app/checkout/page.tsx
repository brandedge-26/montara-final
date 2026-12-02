import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = { title: "結帳 — MONTARA" };

export default function CheckoutPage() {
  return <CheckoutView />;
}
