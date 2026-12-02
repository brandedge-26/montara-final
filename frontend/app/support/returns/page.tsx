"use client";

import { useApp } from "@/lib/state/AppContext";
import { SupportPolicy } from "@/components/support/SupportPolicy";

export default function SupportReturnsPage() {
  const { t } = useApp();
  return (
    <SupportPolicy
      small="MONTARA ASSISTANCE"
      title={t("配送與退換", "Shipping & returns")}
      heading={t("配送資訊，隨正式系列公布。", "Delivery details, with the live collection.")}
      body={t(
        "此預覽尚未接受訂單或付款。實際配送與退換貨政策將於開放訂購前提供。",
        "This preview does not accept orders or payments. Approved delivery and return policies will be provided before ordering opens.",
      )}
    />
  );
}
