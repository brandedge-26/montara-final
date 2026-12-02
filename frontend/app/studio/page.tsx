"use client";

import { useApp } from "@/lib/state/AppContext";
import { products, collections, collectionFor, productPath } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";
import { Icon } from "@/components/Icons";

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function StudioPage() {
  const { t, l, name } = useApp();

  const exportCsv = () => {
    const header = "sku,name,collection,category,price,format";
    const rows = products.map((p) =>
      [p.sku, name(p), l(collectionFor(p.category)), p.category, p.price ?? "", p.format ?? ""]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    downloadFile("montara-concept-catalog.csv", [header, ...rows].join("\n"), "text/csv");
  };

  const exportJson = () => {
    downloadFile("montara-product-structure.json", JSON.stringify(products, null, 2), "application/json");
  };

  return (
    <>
      <PageTop
        small="MONTARA BRAND STUDIO"
        title={t("下一個階段，<br>從清楚的資料開始。", "A considered<br><em>commerce foundation.</em>")}
        desc={t(
          "這是品牌規劃工作台。此處的資料為概念目錄，並非即時商務分析或庫存管理。",
          "A planning workspace for the brand. This is a concept catalog, rather than live commerce analytics or inventory management.",
        )}
      />
      <section className="section studio-section">
        <div className="studio-stats">
          <article>
            <span>CATALOG CONCEPTS</span>
            <strong>{products.length}</strong>
            <small>{t("目前系列概念", "Current collection concepts")}</small>
          </article>
          <article>
            <span>SOURCE FAMILIES</span>
            <strong>{collections.length - 1}</strong>
            <small>{t("另含精選禮遇分類", "Plus an overlapping gift edit")}</small>
          </article>
          <article>
            <span>LIVE ORDERS</span>
            <strong>—</strong>
            <small>{t("商務服務尚未連接", "Commerce is not connected")}</small>
          </article>
          <article>
            <span>COMMERCE SOURCE</span>
            <strong className="studio-shopify">Shopify</strong>
            <small>{t("正式商品與訂單的唯一來源", "The intended live source of truth")}</small>
          </article>
        </div>
        <div className="studio-tools">
          <h2>{t("目錄的下一步。", "Prepare the collection.")}</h2>
          <div>
            <button type="button" className="button" onClick={exportCsv}>
              <span>{t("匯出概念目錄 CSV", "Export concept catalog CSV")}</span>
              <Icon id="download" />
            </button>
            <button type="button" className="button button-secondary" onClick={exportJson}>
              <span>{t("匯出商品結構 JSON", "Export product structure JSON")}</span>
              <Icon id="download" />
            </button>
          </div>
        </div>
        <div className="studio-table-wrap">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>{t("商品概念", "Object concept")}</th>
                <th>{t("系列", "Collection")}</th>
                <th>{t("資料狀態", "Data status")}</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.sku}</td>
                  <td>
                    <a href={productPath(p)}>{name(p)}</a>
                  </td>
                  <td>{l(collectionFor(p.category))}</td>
                  <td>
                    <span className="status-tag">{t("待核准規格", "Awaiting approved specifications")}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="studio-integration">
          <h2>{t("商務服務的連接。", "Connect the commerce layer.")}</h2>
          <p>
            {t(
              "正式上線前，須由品牌提供 Shopify 商店、核准目錄、售價、庫存、結帳、物流、顧客帳戶與政策。Shopee、LINE、忠誠度、分析與郵件服務依實際整合啟用。",
              "Launch requires the merchant-owned Shopify store, approved catalog, pricing, stock, checkout, logistics, customer accounts and policies. Shopee, LINE, loyalty, analytics and messaging are enabled through tested merchant integrations.",
            )}
          </p>
          <span>SHOPIFY / SHOPEE TAIWAN / MARKETS / CUSTOMER ACCESS</span>
        </div>
      </section>
    </>
  );
}
