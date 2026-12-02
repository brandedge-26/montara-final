"use client";

import { useApp } from "@/lib/state/AppContext";
import { SupportPolicy } from "@/components/support/SupportPolicy";

export default function SupportTermsPage() {
  const { t } = useApp();
  return (
    <SupportPolicy
      small="MONTARA ASSISTANCE"
      title={t("體驗預覽條款", "About this preview")}
      heading={t("一場體驗的預覽。", "A first experience.")}
      body={t(
        "MONTARA 的介面、影像、包裝與物件在此呈現設計方向。它們並非核准商品規格或可購買的承諾。本預覽不接受訂單或付款。正式條款與產品資訊將在正式開店時公布。",
        "The MONTARA interface, imagery, packaging and object concepts show a design direction. They are not approved commercial specifications or an offer to purchase. This preview accepts no orders or payments. Approved terms and product information will accompany the live collection.",
      )}
    />
  );
}
