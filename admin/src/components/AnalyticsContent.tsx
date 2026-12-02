"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import StatusBadge from "./StatusBadge";
import StarRating from "./StarRating";
import { usePageHeader } from "./PageHeaderContext";
import { getAvatarColor } from "@/lib/avatarColor";
import { api, ApiRequestError } from "@/lib/api";
import { formatNTD, type AdminOrder } from "@/lib/orders";
import { ORDER_STATUSES } from "@/lib/orderStatus";
import { enrichCustomers, type AdminCustomer } from "@/lib/customers";
import type { AdminReview } from "@/lib/reviews";
import { formatPromoValue, type AdminPromoCode } from "@/lib/promoCodes";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

function isCounted(order: AdminOrder) {
  return order.status !== "Cancelled";
}

export default function AnalyticsContent() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [promoCodes, setPromoCodes] = useState<AdminPromoCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get<{ orders: AdminOrder[] }>("/admin/orders"),
      api.get<{ customers: AdminCustomer[] }>("/admin/customers"),
      api.get<{ reviews: AdminReview[] }>("/admin/reviews"),
      api.get<{ promoCodes: AdminPromoCode[] }>("/admin/promo-codes"),
    ])
      .then(([ordersData, customersData, reviewsData, promoData]) => {
        if (cancelled) return;
        setOrders(ordersData.orders);
        setCustomers(customersData.customers);
        setReviews(reviewsData.reviews);
        setPromoCodes(promoData.promoCodes);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiRequestError
              ? err.message
              : "Couldn't load analytics. Please try again.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const topCustomers = enrichCustomers(customers, orders)
    .slice()
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5);

  const totalOrders = orders.length;
  const statusCounts = ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
  }));

  const totalDiscountGiven = orders
    .filter(isCounted)
    .reduce((sum, o) => sum + o.discountAmount, 0);
  const topPromoCodes = promoCodes
    .slice()
    .sort((a, b) => b.usageCount - a.usageCount)
    .slice(0, 5);

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));
  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const subtitle = isLoading
    ? "Loading analytics…"
    : "A closer look at orders, customers and reviews.";
  usePageHeader("Analytics", subtitle);

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1
          className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
        >
          Analytics
        </h1>
        <p className="mt-2 text-sm text-charcoal/60 dark:text-ivory/60">
          {subtitle}
        </p>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-400/10 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Orders by status */}
        <div className="rounded-2xl border border-charcoal/10 bg-background p-6 dark:border-ivory/10">
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            Orders by status
          </h2>
          <div className="mt-5 flex flex-col gap-4">
            {statusCounts.map(({ status, count }) => {
              const pct = totalOrders ? Math.round((count / totalOrders) * 100) : 0;
              return (
                <div key={status}>
                  <div className="flex items-center justify-between text-sm">
                    <StatusBadge status={status} />
                    <span className="text-charcoal/60 [font-variant-numeric:tabular-nums] dark:text-ivory/60">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-charcoal/5 dark:bg-ivory/5">
                    <div
                      className="h-full rounded-full bg-[#225355] dark:bg-[#4FB3AB]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {!isLoading && totalOrders === 0 && (
              <p className="text-sm text-charcoal/50 dark:text-ivory/50">
                No orders yet.
              </p>
            )}
          </div>
        </div>

        {/* Review ratings */}
        <div className="rounded-2xl border border-charcoal/10 bg-background p-6 dark:border-ivory/10">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-charcoal dark:text-ivory">
              Review ratings
            </h2>
            {reviews.length > 0 && (
              <div className="flex items-center gap-2">
                <StarRating rating={Math.round(averageRating)} />
                <span className="text-sm text-charcoal/60 dark:text-ivory/60">
                  {averageRating.toFixed(1)} avg
                </span>
              </div>
            )}
          </div>
          <div className="mt-5 flex flex-col gap-3">
            {ratingCounts.map(({ star, count }) => {
              const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-3">
                  <span className="w-10 shrink-0 text-sm text-charcoal/60 dark:text-ivory/60">
                    {star}★
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-charcoal/5 dark:bg-ivory/5">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-sm text-charcoal/60 [font-variant-numeric:tabular-nums] dark:text-ivory/60">
                    {count}
                  </span>
                </div>
              );
            })}
            {!isLoading && reviews.length === 0 && (
              <p className="text-sm text-charcoal/50 dark:text-ivory/50">
                No reviews yet.
              </p>
            )}
          </div>
        </div>

        {/* Top customers */}
        <div className="rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
          <div className="p-6 pb-4">
            <h2 className="text-base font-medium text-charcoal dark:text-ivory">
              Top customers
            </h2>
          </div>
          <div className="flex flex-col divide-y divide-charcoal/5 dark:divide-ivory/5">
            {topCustomers.map((customer) => (
              <div
                key={customer._id}
                className="flex items-center justify-between gap-3 px-6 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-medium text-ivory"
                    style={{ backgroundColor: getAvatarColor(customer._id) }}
                  >
                    {customer.name.trim().slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-charcoal dark:text-ivory">
                      {customer.name}
                    </p>
                    <p className="truncate text-xs text-charcoal/50 dark:text-ivory/50">
                      {customer.ordersCount} order{customer.ordersCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-medium text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                  {formatNTD(customer.totalSpent)}
                </span>
              </div>
            ))}
            {!isLoading && topCustomers.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-charcoal/50 dark:text-ivory/50">
                No customers yet.
              </p>
            )}
          </div>
        </div>

        {/* Promo code performance */}
        <div className="rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
          <div className="flex items-center justify-between p-6 pb-4">
            <h2 className="text-base font-medium text-charcoal dark:text-ivory">
              Promo code performance
            </h2>
            <span className="text-sm text-charcoal/60 dark:text-ivory/60">
              {formatNTD(totalDiscountGiven)} given
            </span>
          </div>
          <div className="flex flex-col divide-y divide-charcoal/5 dark:divide-ivory/5">
            {topPromoCodes.map((promo) => (
              <div
                key={promo._id}
                className="flex items-center justify-between gap-3 px-6 py-3.5"
              >
                <div className="min-w-0">
                  <p className="font-medium text-charcoal dark:text-ivory">{promo.code}</p>
                  <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                    {formatPromoValue(promo)}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-charcoal/70 [font-variant-numeric:tabular-nums] dark:text-ivory/70">
                  {promo.usageCount} use{promo.usageCount === 1 ? "" : "s"}
                </span>
              </div>
            ))}
            {!isLoading && topPromoCodes.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-charcoal/50 dark:text-ivory/50">
                No promo codes yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
