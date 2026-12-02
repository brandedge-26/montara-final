"use client";

import { useApp } from "@/lib/state/AppContext";
import { SupportPolicy } from "@/components/support/SupportPolicy";

export default function SupportSustainabilityPage() {
  const { t } = useApp();
  return (
    <SupportPolicy
      small="MONTARA ASSISTANCE"
      title={t("天然材質的觀點", "A natural material perspective")}
      heading={t("以清楚的資訊，回應天然之美。", "Natural beauty, with clear information.")}
      body={t(
        "天然材質的思考，應回到物件的用途、包裝與養護。正式系列的來源與包裝資訊，將依可確認資料呈現；此預覽不以未經證實的環境標章或承諾作為背書。",
        "A material perspective begins with purpose, packaging and care. Sourcing and packaging information for the live collection will be based on confirmed details. This preview does not claim environmental certifications or practices that have not been verified.",
      )}
    />
  );
}
