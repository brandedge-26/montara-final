"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { api, ApiRequestError } from "@/lib/api";
import { Icon } from "../Icons";

interface Review {
  _id: string;
  user: { _id: string; name: string };
  productHref: string;
  rating: number;
  comment: string;
  createdAt: string;
}

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span aria-hidden="true" style={{ color: "#c9a24a", fontSize: size, letterSpacing: 1 }}>
      {"★★★★★".slice(0, value)}
      <span style={{ color: "#d7d7d7" }}>{"★★★★★".slice(value)}</span>
    </span>
  );
}

function RatingPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Rating" style={{ display: "flex", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          style={{ background: "none", border: 0, cursor: "pointer", fontSize: 22, lineHeight: 1, padding: 2, color: n <= value ? "#c9a24a" : "#d7d7d7" }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export function ReviewsSection({ productHref }: { productHref: string }) {
  const { t } = useApp();
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [myReview, setMyReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Resets loading for the new productHref before the fetch below settles
    // — a legitimate external-system sync (the server's review data), not
    // state derivable from props/state alone.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    api
      .get<{ reviews: Review[]; average: number; count: number; myReview: Review | null }>(
        `/reviews?productHref=${encodeURIComponent(productHref)}`,
      )
      .then((data) => {
        if (cancelled) return;
        setReviews(data.reviews);
        setAverage(data.average);
        setCount(data.count);
        setMyReview(data.myReview);
        if (data.myReview) {
          setRating(data.myReview.rating);
          setComment(data.myReview.comment);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productHref]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const data = await api.post<{ review: Review }>("/reviews", { productHref, rating, comment });
      setMyReview(data.review);
      setReviews((prev) => {
        const withoutMine = prev.filter((r) => r._id !== data.review._id);
        const next = [data.review, ...withoutMine];
        return next;
      });
      setCount((c) => (myReview ? c : c + 1));
      setAverage((prevAvg) => {
        const total = myReview ? prevAvg * count - myReview.rating + data.review.rating : prevAvg * count + data.review.rating;
        const nextCount = myReview ? count : count + 1;
        return nextCount ? total / nextCount : 0;
      });
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t("無法送出評論，請再試一次。", "Couldn't submit your review. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!myReview) return;
    try {
      await api.delete(`/reviews/${myReview._id}`);
      setReviews((prev) => prev.filter((r) => r._id !== myReview._id));
      setCount((c) => Math.max(0, c - 1));
      setAverage((prevAvg) => {
        const nextCount = count - 1;
        if (nextCount <= 0) return 0;
        return (prevAvg * count - myReview.rating) / nextCount;
      });
      setMyReview(null);
      setRating(5);
      setComment("");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t("無法刪除評論，請再試一次。", "Couldn't delete your review. Please try again."));
    }
  };

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">OBJECT REVIEWS</p>
          <h2>{t("物件評論", "Object reviews")}</h2>
        </div>
        {!loading && count > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Stars value={Math.round(average)} size={18} />
            <span>
              {average.toFixed(1)} · {count} {t("則評論", "reviews")}
            </span>
          </div>
        )}
      </div>

      {!loading && (
        <>
          {user ? (
            <form onSubmit={handleSubmit} style={{ marginBottom: 32, maxWidth: 560 }}>
              <p className="field-label">{myReview ? t("編輯我的評論", "Edit your review") : t("撰寫評論", "Write a review")}</p>
              <RatingPicker value={rating} onChange={setRating} />
              <textarea
                required
                rows={4}
                maxLength={2000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t("分享你對這件物件的看法…", "Share your thoughts on this object…")}
                style={{ width: "100%", marginTop: 12, padding: "14px 15px", border: "1px solid #d7d7d7", background: "#fbfbfb", fontSize: 14, fontFamily: "inherit" }}
              />
              {error && <p style={{ color: "#b3261e", fontSize: 13, marginTop: 8 }}>{error}</p>}
              <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 12 }}>
                <button type="submit" className="button" disabled={submitting}>
                  {myReview ? t("更新評論", "Update review") : t("送出評論", "Submit review")}
                  <Icon id="arrow" />
                </button>
                {myReview && (
                  <button type="button" className="text-link" onClick={handleDelete}>
                    {t("刪除我的評論", "Delete my review")}
                  </button>
                )}
              </div>
            </form>
          ) : (
            <p className="micro-note" style={{ marginBottom: 32 }}>
              <Link href={`/login?redirect=${encodeURIComponent(productHref)}`}>{t("登入", "Log in")}</Link>{" "}
              {t("以撰寫評論。", "to write a review.")}
            </p>
          )}

          {reviews.length ? (
            <div style={{ display: "grid", gap: 20 }}>
              {reviews.map((r) => (
                <article key={r._id} style={{ borderBottom: "1px solid var(--line, #e5e5e5)", paddingBottom: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <strong>{r.user?.name || t("匿名", "Anonymous")}</strong>
                    <Stars value={r.rating} />
                  </div>
                  <p style={{ fontSize: 13, lineHeight: 1.8, color: "#444" }}>{r.comment}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="micro-note">{t("還沒有評論。成為第一位分享想法的人。", "No reviews yet. Be the first to share your thoughts.")}</p>
          )}
        </>
      )}
    </section>
  );
}
