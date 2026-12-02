"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { ApiRequestError } from "@/lib/api";
import { PageTop } from "../PageTop";
import { Icon } from "../Icons";

export function SignupForm() {
  const { t } = useApp();
  const { signup } = useAuth();
  const router = useRouter();
  const [redirect, setRedirect] = useState("/account");
  const [name, setName] = useState("");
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
      await signup(name, email, password);
      router.push(redirect);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t("建立帳號失敗，請再試一次。", "Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageTop
        small="CREATE ACCOUNT"
        title={t("建立你的帳號。", "Create your account.")}
        desc={t("保存收藏、撰寫評論，並追蹤你的訂單。", "Save objects, write reviews and track your orders.")}
      />
      <section className="section">
        <form className="project-form" style={{ maxWidth: 480, margin: "0 auto" }} onSubmit={handleSubmit}>
          <div className="form-section">
            <span>01</span>
            <div>
              <h2>{t("帳號資訊", "Account details")}</h2>
              <div className="form-grid">
                <label className="full">
                  {t("姓名", "Name")}
                  <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="full">
                  {t("電子郵件", "Email")}
                  <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label className="full">
                  {t("密碼", "Password")}
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <small className="micro-note">{t("至少 8 個字元", "At least 8 characters")}</small>
                </label>
              </div>
            </div>
          </div>
          <div className="form-section form-submit">
            <span>02</span>
            <div>
              {error && <p style={{ color: "#b3261e", fontSize: 13, marginBottom: 12 }}>{error}</p>}
              <button type="submit" className="button" disabled={submitting}>
                {t("建立帳號", "Create account")}
                <Icon id="arrow" />
              </button>
              <p className="micro-note">
                {t("已經有帳號？", "Already have an account?")} <Link href="/login">{t("登入", "Log in")}</Link>
              </p>
            </div>
          </div>
        </form>
      </section>
    </>
  );
}
