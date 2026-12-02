"use client";

import { useApp } from "@/lib/state/AppContext";
import { SupportPolicy } from "@/components/support/SupportPolicy";

export default function SupportPrivacyPage() {
  const { t } = useApp();
  return (
    <SupportPolicy
      small="MONTARA ASSISTANCE"
      title={t("隱私與你的選擇", "Privacy & your selections")}
      heading={t("你的選擇，保留在這裡。", "Your selections stay here.")}
      body={t(
        "此預覽將收藏物件、購物袋選擇、最近瀏覽、命名儀式與語言偏好儲存在此瀏覽器。專案表單只建立本機草稿；不會傳送、上傳參考檔案或建立訂閱。正式商店的隱私政策與同意設定，將於推出時提供。",
        "This preview stores saved objects, selection-bag items, recent views, named rituals and language preferences in this browser. Project forms create local drafts; they do not transmit inquiries, upload reference files or register subscriptions. The live store’s privacy policy and consent settings will be provided at launch.",
      )}
      clearLocal
    />
  );
}
