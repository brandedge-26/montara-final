import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = { title: "建立帳號 — MONTARA" };

export default function SignupPage() {
  return <SignupForm />;
}
