"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { api } from "@/lib/api";
import { formatPrice, type Order } from "@/lib/commerce";
import { PageTop } from "../PageTop";
import { EmptyState } from "../EmptyState";
import { Icon } from "../Icons";

const STATUS_LABEL: Record<Order["status"], [string, string]> = {
  Processing: ["處理中", "Processing"],
  Shipped: ["已出貨", "Shipped"],
  Delivered: ["已送達", "Delivered"],
  Cancelled: ["已取消", "Cancelled"],
};

export function AccountView() {
  const { t } = useApp();
  const { user, loading, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .get<{ orders: Order[] }>("/orders")
      .then((data) => setOrders(data.orders))
      .catch(() => {})
      .finally(() => setOrdersLoading(false));
  }, [user]);

  if (loading) return null;

  if (!user) {
    return (
      <>
        <PageTop small="MY MONTARA" title={t("請先登入。", "Please sign in.")} />
        <section className="section">
          <EmptyState
            heading={t("登入以查看你的帳號。", "Sign in to see your account.")}
            body={t("訂單、收藏與評論都在這裡。", "Your orders, saved objects and reviews live here.")}
            href="/login?redirect=/account"
            label={t("登入", "Log in")}
          />
        </section>
      </>
    );
  }

  return (
    <>
      <PageTop small="MY MONTARA" title={t("一個，<br>屬於你的地方。", "A space,<br><em>personally yours.</em>")} desc={user.email} />
      <section className="section account-layout">
        <aside>
          <div className="account-monogram">{user.name.charAt(0).toLowerCase()}.</div>
          <h2>{user.name}</h2>
          <button type="button" className="text-link" onClick={() => logout()}>
            {t("登出", "Log out")}
            <Icon id="arrow" />
          </button>
        </aside>
        <div>
          <section>
            <div className="section-heading">
              <h2>{t("我的訂單", "My orders")}</h2>
            </div>
            {ordersLoading ? null : orders.length ? (
              <div style={{ display: "grid", gap: 16 }}>
                {orders.map((order) => (
                  <Link
                    key={order._id}
                    href={`/account/orders/${order._id}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      border: "1px solid #e5e5e5",
                      padding: "16px 20px",
                    }}
                  >
                    <span>
                      <strong>{order.orderNumber}</strong>
                      <br />
                      <small>{new Date(order.createdAt).toLocaleDateString()}</small>
                    </span>
                    <span>{formatPrice(order.subtotal - order.discountAmount)}</span>
                    <span className="status-tag">{t(...STATUS_LABEL[order.status])}</span>
                    <Icon id="arrow" />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                heading={t("還沒有訂單。", "No orders yet.")}
                body={t("探索系列，開始你的第一筆訂購。", "Explore the collection and place your first order.")}
                label={t("探索物件", "Explore objects")}
              />
            )}
          </section>
        </div>
      </section>
    </>
  );
}
