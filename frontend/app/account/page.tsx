import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";

export const metadata: Metadata = { title: "我的 MONTARA" };

export default function AccountPage() {
  return <AccountView />;
}
