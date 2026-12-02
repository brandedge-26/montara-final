"use client";

import { useApp } from "@/lib/state/AppContext";
import { SupportPolicy } from "@/components/support/SupportPolicy";

export default function SupportShippingPage() {
  const { t } = useApp();
  return (
    <SupportPolicy
      small="MONTARA ASSISTANCE"
      title={t("配送與退換", "Shipping & returns")}
      heading={t("配送資訊，隨正式系列公布。", "Delivery details, with the live collection.")}
      body={t(
        "此預覽尚未接受訂單。台灣與國際配送方式、費用、到貨時間與退換貨政策，將依正式推出的商品、服務地區與可用物流，在開放訂購前提供。",
        "This preview does not accept orders. Taiwan and international delivery methods, costs, timelines and return policies will be provided before ordering opens, according to approved products, service regions and available logistics.",
      )}
    />
  );
}
