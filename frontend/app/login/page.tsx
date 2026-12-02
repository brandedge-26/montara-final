import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "登入 — MONTARA" };

export default function LoginPage() {
  return <LoginForm />;
}
