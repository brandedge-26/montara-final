"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { api, ApiRequestError } from "@/lib/api";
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

export function OrderDetailView({ orderId }: { orderId: string }) {
  const { t } = useApp();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!user) return;
    api
      .get<{ order: Order }>(`/orders/${orderId}`)
      .then((data) => setOrder(data.order))
      .catch((err) => setError(err instanceof ApiRequestError ? err.message : t("找不到這筆訂單。", "This order couldn't be found.")))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, orderId]);

  const handleCancel = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const data = await api.patch<{ order: Order }>(`/orders/${orderId}/cancel`);
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t("無法取消訂單。", "Couldn't cancel this order."));
    } finally {
      setCancelling(false);
    }
  };

  if (authLoading || loading) return null;

  if (!user) {
    return (
      <>
        <PageTop small="MY MONTARA" title={t("請先登入。", "Please sign in.")} />
        <section className="section">
          <EmptyState
            heading={t("登入以查看訂單。", "Sign in to see this order.")}
            body=""
            href={`/login?redirect=/account/orders/${orderId}`}
            label={t("登入", "Log in")}
          />
        </section>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <PageTop small="ORDER" title={t("找不到這筆訂單。", "Order not found.")} />
        <section className="section">
          <EmptyState heading={t("這筆訂單不存在。", "This order doesn't exist.")} body="" href="/account" label={t("回到我的帳號", "Back to my account")} />
        </section>
      </>
    );
  }

  const total = order.subtotal - order.discountAmount;

  return (
    <>
      <PageTop
        small="ORDER"
        title={order.orderNumber}
        desc={`${t(...STATUS_LABEL[order.status])} · ${new Date(order.createdAt).toLocaleDateString()}`}
      />
      <section className="section">
        {error && <p style={{ color: "#b3261e", fontSize: 13, marginBottom: 16 }}>{error}</p>}
        <div style={{ display: "grid", gap: 12, marginBottom: 24 }}>
          {order.items.map((item) => (
            <div key={item.productHref} style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{item.price}</span>
            </div>
          ))}
        </div>
        {order.discountCode && (
          <p className="micro-note" style={{ marginBottom: 12 }}>
            {order.discountCode}: -{formatPrice(order.discountAmount)}
          </p>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 16, borderTop: "1px solid #e5e5e5", paddingTop: 12, marginBottom: 28 }}>
          <span>{t("總計", "Total")}</span>
          <span>{formatPrice(total)}</span>
        </div>

        <h3>{t("收件地址", "Shipping address")}</h3>
        <p className="micro-note">
          {order.contact.name}
          <br />
          {order.shippingAddress.address1}
          {order.shippingAddress.address2 ? `, ${order.shippingAddress.address2}` : ""}
          <br />
          {order.shippingAddress.city}, {order.shippingAddress.postalCode}
          <br />
          {order.shippingAddress.country}
          <br />
          {order.contact.email} · {order.contact.phone}
        </p>

        {order.status === "Processing" && (
          <button type="button" className="button button-secondary" style={{ marginTop: 24 }} onClick={handleCancel} disabled={cancelling}>
            {t("取消訂單", "Cancel order")}
            <Icon id="close" />
          </button>
        )}
      </section>
    </>
  );
}
