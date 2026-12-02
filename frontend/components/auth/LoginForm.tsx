"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { ApiRequestError } from "@/lib/api";
import { PageTop } from "../PageTop";
import { Icon } from "../Icons";

export function LoginForm() {
  const { t } = useApp();
  const { login } = useAuth();
  const router = useRouter();
  const [redirect, setRedirect] = useState("/account");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // One-time read of the browser's URL on mount — a legitimate
    // external-system sync, not derived state.
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRedirect(params.get("redirect") || "/account");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      router.push(redirect);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t("登入失敗，請再試一次。", "Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageTop
        small="SIGN IN"
        title={t("歡迎回來。", "Welcome back.")}
        desc={t("登入以查看訂單、收藏與評論。", "Sign in to see your orders, saved objects and reviews.")}
      />
      <section className="section">
        <form className="project-form" style={{ maxWidth: 480, margin: "0 auto" }} onSubmit={handleSubmit}>
          <div className="form-section">
            <span>01</span>
            <div>
              <h2>{t("帳號資訊", "Account details")}</h2>
              <div className="form-grid">
                <label className="full">
                  {t("電子郵件", "Email")}
                  <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label className="full">
                  {t("密碼", "Password")}
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>
          <div className="form-section form-submit">
            <span>02</span>
            <div>
              {error && <p style={{ color: "#b3261e", fontSize: 13, marginBottom: 12 }}>{error}</p>}
              <button type="submit" className="button" disabled={submitting}>
                {t("登入", "Log in")}
                <Icon id="arrow" />
              </button>
              <p className="micro-note">
                {t("還沒有帳號？", "Don't have an account?")}{" "}
                <Link href="/signup">{t("立即建立", "Create one")}</Link>
              </p>
            </div>
          </div>
        </form>
      </section>
    </>
  );
}
