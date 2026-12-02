"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { useWishlist } from "@/lib/state/WishlistContext";
import { findProduct } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";
import { ProductGrid } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { EmptyState } from "@/components/EmptyState";
import { ArrowLink } from "@/components/LinkButtons";
import { Icon } from "@/components/Icons";

function hrefToProduct(href: string) {
  return findProduct(href.replace(/^\/product\//, ""));
}

export function SavedView() {
  const { t, saved, rituals, loadRitual, deleteRitual } = useApp();
  const { user } = useAuth();
  const wishlist = useWishlist();

  const savedProducts = user
    ? wishlist.items.map((item) => hrefToProduct(item.productHref)).filter((p): p is NonNullable<typeof p> => Boolean(p))
    : saved.map((id) => findProduct(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      <PageTop
        small="YOUR PERSONAL COLLECTION"
        title={t("留下，<br>讓你心動的片刻。", "Keep what<br><em>speaks to you.</em>")}
        desc={t("你收藏的物件與命名儀式，保留在這個瀏覽器。", "Your saved objects and named rituals, kept in this browser.")}
      />
      <section className="section saved-section">
        <div className="section-heading">
          <h2>{t("收藏物件", "Saved objects")}</h2>
          <span className="eyebrow">{savedProducts.length} OBJECTS</span>
        </div>
        {!user && (
          <p className="micro-note">
            {t("登入後，收藏將同步到你的帳號。", "Sign in to sync your saved objects to your account.")}{" "}
            <Link href="/login?redirect=/saved">{t("登入", "Log in")}</Link>
          </p>
        )}
        {savedProducts.length ? (
          <div className="object-grid">
            <ProductGrid list={savedProducts} />
          </div>
        ) : (
          <EmptyState
            heading={t("慢慢找到，你喜歡的。", "Something will speak to you.")}
            body={t("點選物件上的愛心，即可在這裡保留。", "Use the heart on an object to keep it here.")}
            label={t("探索物件", "Explore objects")}
          />
        )}
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>{t("我的儀式", "My rituals")}</h2>
          <ArrowLink href="/ritual-builder">{t("打造一份新儀式", "Compose a new ritual")}</ArrowLink>
        </div>
        {rituals.length ? (
          <div className="saved-ritual-grid">
            {rituals.map((r, i) => (
              <article className="saved-ritual" key={r.id}>
                <div>
                  {r.ids.map((id) => {
                    const p = findProduct(id);
                    return p ? <ProductImage key={id} p={p} /> : null;
                  })}
                </div>
                <span className="eyebrow">PERSONAL COMPOSITION / {String(i + 1).padStart(2, "0")}</span>
                <h3>{r.name}</h3>
                <p>
                  {r.ids.length} {t("件物件", "objects")}
                </p>
                <div className="saved-ritual-actions">
                  <Link className="text-link" href="/ritual-builder" onClick={() => loadRitual(r.id)}>
                    {t("繼續編輯", "Open & edit")}
                    <Icon id="arrow" />
                  </Link>
                  <button type="button" className="icon-button" aria-label="Delete saved ritual" onClick={() => deleteRitual(r.id)}>
                    <Icon id="close" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            heading={t("為一份日常，取個名字。", "Give an everyday moment a name.")}
            body={t("在儀式工作台中，組合並儲存你喜歡的物件。", "Compose and save considered objects at the ritual worktable.")}
            href="/ritual-builder"
            label={t("開啟儀式工作台", "Open the worktable")}
          />
        )}
      </section>
    </>
  );
}
