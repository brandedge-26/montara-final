"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";
import { findProduct, productPath, collectionFor } from "@/lib/data/products";
import { Icon } from "../../Icons";
import { ProductImage } from "../../ProductImage";
import { EmptyState } from "../../EmptyState";

export function BagPanel() {
  const {
    bag,
    adminBag,
    t,
    l,
    name,
    setBagQty,
    removeBag,
    moveBagToSaved,
    addBag,
    setAdminBagQty,
    removeAdminBag,
    closeOverlay,
  } = useApp();
  const router = useRouter();

  const rows = bag.map((x) => ({ ...x, p: findProduct(x.id)! })).filter((x) => x.p);
  const companions = [33, 41, 23, 11]
    .map((id) => findProduct(id)!)
    .filter((p) => !bag.some((x) => x.id === p.id))
    .slice(0, 2);

  const goTo = (href: string) => {
    closeOverlay();
    router.push(href);
  };

  const bagToRitual = () => {
    const ids = bag
      .filter((x) => !findProduct(x.id)?.professional)
      .map((x) => x.id)
      .slice(0, 4);
    if (!ids.length) goTo("/business/brief");
    else goTo("/ritual-builder?items=" + ids.join(","));
  };

  return (
    <>
      <p className="eyebrow">YOUR PERSONAL SELECTION</p>
      <h2>{t("我的選擇。", "The selection bag.", "選んだアイテム。", "나의 선택.")}</h2>
      <p className="overlay-note">{t("一件物件，一份用心。", "One object. A little more intention.")}</p>
      {rows.length || adminBag.length ? (
        <>
          <div className="bag-items">
            {adminBag.map((item) => (
              <article className="bag-item" key={item.productHref}>
                <Link href={item.productHref} onClick={closeOverlay}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.name} loading="lazy" />
                </Link>
                <div>
                  <small>{item.price}</small>
                  <h3>
                    <Link href={item.productHref} onClick={closeOverlay}>
                      {item.name}
                    </Link>
                  </h3>
                  <div className="bag-item-actions">
                    <div className="quantity">
                      <button type="button" onClick={() => setAdminBagQty(item.productHref, -1)} aria-label="Decrease quantity">
                        <Icon id="minus" />
                      </button>
                      <output>{item.qty}</output>
                      <button type="button" onClick={() => setAdminBagQty(item.productHref, 1)} aria-label="Increase quantity">
                        <Icon id="plus" />
                      </button>
                    </div>
                    <button type="button" onClick={() => removeAdminBag(item.productHref)} aria-label="Remove object">
                      <Icon id="close" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
            {rows.map(({ p, qty }) => (
              <article className="bag-item" key={p.id}>
                <Link href={productPath(p)} onClick={closeOverlay}>
                  <ProductImage p={p} />
                </Link>
                <div>
                  <small>{p.sku}</small>
                  <h3>
                    <Link href={productPath(p)} onClick={closeOverlay}>
                      {name(p)}
                    </Link>
                  </h3>
                  <p>{p.format || l(collectionFor(p.category))}</p>
                  <div className="bag-item-actions">
                    <div className="quantity">
                      <button type="button" onClick={() => setBagQty(p.id, -1)} aria-label="Decrease quantity">
                        <Icon id="minus" />
                      </button>
                      <output>{qty}</output>
                      <button type="button" onClick={() => setBagQty(p.id, 1)} aria-label="Increase quantity">
                        <Icon id="plus" />
                      </button>
                    </div>
                    <button type="button" onClick={() => moveBagToSaved(p.id)}>
                      {t("移至收藏", "Move to saved")}
                    </button>
                    <button type="button" onClick={() => removeBag(p.id)} aria-label="Remove object">
                      <Icon id="close" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="bag-summary">
            <span>{t("已選擇", "SELECTED")}</span>
            <strong>
              {rows.reduce((n, x) => n + x.qty, 0) + adminBag.reduce((n, x) => n + x.qty, 0)} {t("件物件", "objects", "点", "개")}
            </strong>
          </div>
          <div className="bag-preview-message">
            <span className="status-dot" />
            <p>
              {t(
                "正式售價尚未公布；結帳金額僅為示意。",
                "Approved pricing isn't published yet — checkout totals are illustrative.",
              )}
            </p>
          </div>
          <button type="button" className="button" onClick={() => goTo("/checkout")}>
            {t("前往結帳", "Go to checkout")}
            <Icon id="arrow" />
          </button>
          <button type="button" className="button button-secondary bag-keep" onClick={bagToRitual}>
            {t("以此打造一份儀式", "Make a ritual from this")}
            <Icon id="arrow" />
          </button>
          {companions.length > 0 && (
            <>
              <h3 className="bag-companion-heading">{t("也許，這份片刻還需要…", "A thoughtful companion…")}</h3>
              <div className="bag-companions">
                {companions.map((p) => (
                  <div key={p.id}>
                    <ProductImage p={p} />
                    <span>{name(p)}</span>
                    <button type="button" className="icon-button" onClick={() => addBag(p.id)} aria-label="Add companion">
                      <Icon id="plus" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <EmptyState
          heading={t("留一點空間，給美好日常。", "Room for something considered.")}
          body={t("選一件天然礦物，開始你的專屬儀式。", "Choose a mineral object to begin your own ritual.")}
          label={t("探索物件", "Explore objects")}
        />
      )}
    </>
  );
}
