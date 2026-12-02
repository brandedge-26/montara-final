"use client";

import { useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { findProduct } from "@/lib/data/products";
import { api, ApiRequestError } from "@/lib/api";
import { commerceItem, parsePrice, formatPrice, type OrderItem, type Order } from "@/lib/commerce";
import { PageTop } from "../PageTop";
import { EmptyState } from "../EmptyState";
import { Icon } from "../Icons";

export function CheckoutView() {
  const { t, name, bag, adminBag, clearBag, clearAdminBag } = useApp();
  const { user } = useAuth();

  const catalogItems: OrderItem[] = bag
    .map((x) => {
      const p = findProduct(x.id);
      if (!p) return null;
      return { ...commerceItem(p, name(p)), quantity: x.qty };
    })
    .filter((x): x is OrderItem => Boolean(x));
  // Admin-catalog bag rows already carry their own name/image/price (see
  // AppContext's AdminBagItem) — no catalog lookup needed, just the qty.
  const adminItems: OrderItem[] = adminBag.map(({ qty, ...item }) => ({ ...item, quantity: qty }));
  const items: OrderItem[] = [...catalogItems, ...adminItems];

  const subtotal = items.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0);

  const [contactName, setContactName] = useState(user?.name ?? "");
  const [contactEmail, setContactEmail] = useState(user?.email ?? "");
  const [contactPhone, setContactPhone] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Taiwan");

  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<{ code: string; discountAmount: number } | null>(null);
  const [promoChecking, setPromoChecking] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const applyPromo = async () => {
    setPromoError(null);
    setPromoChecking(true);
    try {
      const data = await api.post<{ code: string; discountAmount: number }>("/promo-codes/validate", {
        code: promoInput,
        subtotal,
      });
      setPromo(data);
    } catch (err) {
      setPromo(null);
      setPromoError(err instanceof ApiRequestError ? err.message : t("無法套用折扣碼。", "Couldn't apply this code."));
    } finally {
      setPromoChecking(false);
    }
  };

  const total = Math.max(0, subtotal - (promo?.discountAmount ?? 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    setSubmitting(true);
    try {
      const data = await api.post<{ order: Order }>("/orders", {
        items,
        contact: { name: contactName, email: contactEmail, phone: contactPhone },
        shippingAddress: { address1, address2, city, postalCode, country },
        promoCode: promo?.code,
      });
      clearBag();
      clearAdminBag();
      setPlacedOrder(data.order);
    } catch (err) {
      setOrderError(err instanceof ApiRequestError ? err.message : t("無法建立訂單，請再試一次。", "Couldn't place your order. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <>
        <PageTop small="ORDER CONFIRMED" title={t("訂單已送出。", "Your order is in.")} desc={`${t("訂單編號", "Order number")} ${placedOrder.orderNumber}`} />
        <section className="section">
          <EmptyState
            heading={t("感謝你的訂購。", "Thank you for your order.")}
            body={t("你可以在我的帳號中查看訂單狀態。", "You can track its status from your account.")}
            href="/account"
            label={t("查看我的訂單", "View my orders")}
          />
        </section>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <PageTop small="CHECKOUT" title={t("請先登入。", "Please sign in.")} />
        <section className="section">
          <EmptyState
            heading={t("登入後即可結帳。", "Sign in to check out.")}
            body={t("結帳需要你的帳號，才能追蹤訂單狀態。", "An account lets you track this order afterwards.")}
            href="/login?redirect=/checkout"
            label={t("登入", "Log in")}
          />
        </section>
      </>
    );
  }

  if (!items.length) {
    return (
      <>
        <PageTop small="CHECKOUT" title={t("你的選擇是空的。", "Your selection is empty.")} />
        <section className="section">
          <EmptyState
            heading={t("先選擇幾件物件。", "Choose a few objects first.")}
            body={t("將物件加入你的選擇，即可在這裡結帳。", "Add objects to your selection, then check out here.")}
            label={t("探索物件", "Explore objects")}
          />
        </section>
      </>
    );
  }

  return (
    <>
      <PageTop small="CHECKOUT" title={t("完成你的訂購。", "Complete your order.")} />
      <section className="section brief-layout">
        <form className="project-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <span>01</span>
            <div>
              <h2>{t("聯絡資訊", "Contact details")}</h2>
              <div className="form-grid">
                <label className="full">
                  {t("姓名", "Name")}
                  <input required value={contactName} onChange={(e) => setContactName(e.target.value)} />
                </label>
                <label>
                  {t("電子郵件", "Email")}
                  <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                </label>
                <label>
                  {t("電話", "Phone")}
                  <input required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                </label>
              </div>
            </div>
          </div>
          <div className="form-section">
            <span>02</span>
            <div>
              <h2>{t("收件地址", "Shipping address")}</h2>
              <div className="form-grid">
                <label className="full">
                  {t("地址", "Address")}
                  <input required value={address1} onChange={(e) => setAddress1(e.target.value)} />
                </label>
                <label className="full">
                  {t("地址（第二行，選填）", "Address line 2 (optional)")}
                  <input value={address2} onChange={(e) => setAddress2(e.target.value)} />
                </label>
                <label>
                  {t("城市", "City")}
                  <input required value={city} onChange={(e) => setCity(e.target.value)} />
                </label>
                <label>
                  {t("郵遞區號", "Postal code")}
                  <input required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                </label>
                <label className="full">
                  {t("國家", "Country")}
                  <input required value={country} onChange={(e) => setCountry(e.target.value)} />
                </label>
              </div>
            </div>
          </div>
          <div className="form-section form-submit">
            <span>03</span>
            <div>
              {orderError && <p style={{ color: "#b3261e", fontSize: 13, marginBottom: 12 }}>{orderError}</p>}
              <button type="submit" className="button" disabled={submitting}>
                {t("送出訂單", "Place order")}
                <Icon id="arrow" />
              </button>
            </div>
          </div>
        </form>
        <aside className="brief-aside">
          <h3>{t("訂單摘要", "Order summary")}</h3>
          <div style={{ display: "grid", gap: 12, marginBottom: 20 }}>
            {items.map((item) => (
              <div key={item.productHref} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{item.price}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <input
              placeholder={t("折扣碼", "Promo code")}
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              style={{ flex: 1, padding: "10px 12px", border: "1px solid #d7d7d7", background: "#fbfbfb" }}
            />
            <button
              type="button"
              className="button button-secondary"
              onClick={applyPromo}
              disabled={promoChecking || !promoInput.trim()}
            >
              {t("套用", "Apply")}
            </button>
          </div>
          {promoError && <p style={{ color: "#b3261e", fontSize: 12, marginBottom: 12 }}>{promoError}</p>}
          {promo && (
            <p className="micro-note" style={{ marginBottom: 12 }}>
              {promo.code}: -{formatPrice(promo.discountAmount)}
            </p>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontWeight: 600,
              fontSize: 16,
              borderTop: "1px solid #e5e5e5",
              paddingTop: 12,
            }}
          >
            <span>{t("總計", "Total")}</span>
            <span>{formatPrice(total)}</span>
          </div>
          <p className="micro-note" style={{ marginTop: 12 }}>
            {t(
              "目前系列尚未公布正式售價；金額僅為示意。",
              "The live collection doesn't have approved pricing yet — amounts shown are illustrative.",
            )}
          </p>
        </aside>
      </section>
    </>
  );
}
