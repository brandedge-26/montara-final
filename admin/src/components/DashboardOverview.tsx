"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import StatTile, { type StatTileData } from "./StatTile";
import RevenueChart from "./RevenueChart";
import StatusBadge from "./StatusBadge";
import { usePageHeader } from "./PageHeaderContext";
import { api, ApiRequestError } from "@/lib/api";
import {
  formatNTD,
  formatCompactNTD,
  orderTotal,
  parsePrice,
  type AdminOrder,
} from "@/lib/orders";
import type { AdminCustomer } from "@/lib/customers";
import type { RevenuePoint } from "@/lib/mockData";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

const SUBTITLE = "Welcome back — here's what's happening with Montara.";
const RECENT_ORDERS_LIMIT = 6;
const TOP_PRODUCTS_LIMIT = 5;
const REVENUE_DAYS = 14;

type TopProduct = { name: string; unitsSold: number; revenue: number };

// Cancelled orders never became real revenue — excluded from money/units
// stats, but still counted in "Orders" (it's honestly how many came in).
function isCounted(order: AdminOrder) {
  return order.status !== "Cancelled";
}

function buildTopProducts(orders: AdminOrder[]): TopProduct[] {
  const byName = new Map<string, TopProduct>();
  for (const order of orders) {
    if (!isCounted(order)) continue;
    for (const item of order.items) {
      const entry = byName.get(item.name) ?? {
        name: item.name,
        unitsSold: 0,
        revenue: 0,
      };
      entry.unitsSold += item.quantity;
      entry.revenue += parsePrice(item.price) * item.quantity;
      byName.set(item.name, entry);
    }
  }
  return [...byName.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, TOP_PRODUCTS_LIMIT);
}

function buildRevenueSeries(orders: AdminOrder[]): RevenuePoint[] {
  const days: RevenuePoint[] = [];
  const byDay = new Map<string, number>();

  for (const order of orders) {
    if (!isCounted(order)) continue;
    const key = new Date(order.createdAt).toDateString();
    byDay.set(key, (byDay.get(key) ?? 0) + orderTotal(order));
  }

  for (let i = REVENUE_DAYS - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: byDay.get(d.toDateString()) ?? 0,
    });
  }

  return days;
}

export default function DashboardOverview() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get<{ orders: AdminOrder[] }>("/admin/orders"),
      api.get<{ customers: AdminCustomer[] }>("/admin/customers"),
    ])
      .then(([ordersData, customersData]) => {
        if (cancelled) return;
        setOrders(ordersData.orders);
        setCustomerCount(customersData.customers.length);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiRequestError
              ? err.message
              : "Couldn't load dashboard data.",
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

  const countedOrders = orders.filter(isCounted);
  const revenue = countedOrders.reduce((sum, o) => sum + orderTotal(o), 0);
  const aov = countedOrders.length > 0 ? revenue / countedOrders.length : 0;
  const recentOrders = orders.slice(0, RECENT_ORDERS_LIMIT);
  const topProducts = buildTopProducts(orders);
  const revenueSeries = buildRevenueSeries(orders);

  const stats: StatTileData[] = [
    {
      key: "revenue",
      label: "Revenue",
      value: revenue,
      format: "currency",
      displayValue: formatCompactNTD(revenue),
    },
    { key: "orders", label: "Orders", value: orders.length, format: "number" },
    {
      key: "customers",
      label: "Customers",
      value: customerCount,
      format: "number",
    },
    {
      key: "aov",
      label: "Avg. order value",
      value: aov,
      format: "currency",
      displayValue: formatCompactNTD(aov),
    },
  ];

  const subtitle = isLoading ? "Loading…" : SUBTITLE;
  usePageHeader("Dashboard", subtitle);

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1
          className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
        >
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-charcoal/60 dark:text-ivory/60">
          {subtitle}
        </p>
      </div>

      {error && (
        <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-400/10 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatTile key={stat.key} stat={stat} />
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-charcoal/10 bg-background p-6 dark:border-ivory/10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-medium text-charcoal dark:text-ivory">
              Revenue
            </h2>
            <p className="mt-1 text-xs text-charcoal/50 dark:text-ivory/50">
              Last 14 days
            </p>
          </div>
        </div>
        <div className="mt-4">
          <RevenueChart data={revenueSeries} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
          <div className="flex items-center justify-between p-6 pb-4">
            <h2 className="text-base font-medium text-charcoal dark:text-ivory">
              Recent orders
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-charcoal/10 text-xs text-charcoal/50 dark:border-ivory/10 dark:text-ivory/50">
                  <th scope="col" className="px-6 py-3 font-medium">
                    Order
                  </th>
                  <th scope="col" className="px-6 py-3 font-medium">
                    Customer
                  </th>
                  <th scope="col" className="px-6 py-3 font-medium">
                    Date
                  </th>
                  <th scope="col" className="px-6 py-3 font-medium">
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-right font-medium"
                  >
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-charcoal/5 transition-colors last:border-0 hover:bg-charcoal/[0.03] dark:border-ivory/5 dark:hover:bg-ivory/[0.03]"
                  >
                    <td className="px-6 py-3.5 font-medium text-charcoal dark:text-ivory">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-3.5 text-charcoal/70 dark:text-ivory/70">
                      {order.user?.name ?? "—"}
                    </td>
                    <td className="px-6 py-3.5 text-charcoal/50 dark:text-ivory/50">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                      {formatNTD(order.subtotal)}
                    </td>
                  </tr>
                ))}
                {!isLoading && recentOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-10 text-center text-charcoal/50 dark:text-ivory/50"
                    >
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
          <div className="flex items-center justify-between p-6 pb-4">
            <h2 className="text-base font-medium text-charcoal dark:text-ivory">
              Top products
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-charcoal/10 text-xs text-charcoal/50 dark:border-ivory/10 dark:text-ivory/50">
                  <th scope="col" className="px-6 py-3 font-medium">
                    Product
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-right font-medium"
                  >
                    Units
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-right font-medium"
                  >
                    Revenue
                  </th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product) => (
                  <tr
                    key={product.name}
                    className="border-b border-charcoal/5 transition-colors last:border-0 hover:bg-charcoal/[0.03] dark:border-ivory/5 dark:hover:bg-ivory/[0.03]"
                  >
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-charcoal dark:text-ivory">
                        {product.name}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 text-right text-charcoal/70 [font-variant-numeric:tabular-nums] dark:text-ivory/70">
                      {product.unitsSold}
                    </td>
                    <td className="px-6 py-3.5 text-right text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                      {formatNTD(product.revenue)}
                    </td>
                  </tr>
                ))}
                {!isLoading && topProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-6 py-10 text-center text-charcoal/50 dark:text-ivory/50"
                    >
                      No sales yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
