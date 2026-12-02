"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import localFont from "next/font/local";
import StatusBadge from "./StatusBadge";
import { formatNTD, orderTotal, parsePrice, type AdminOrder } from "@/lib/orders";
import { resolveStorefrontImage } from "@/lib/storefront";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function OrderDetailPanel({
  order,
  onClose,
}: {
  order: AdminOrder | null;
  onClose: () => void;
}) {
  const open = order !== null;
  // Keep showing the last order while the panel slides closed (order goes
  // null first) — adjusted during render, not in an effect, per React's
  // "adjusting state when a prop changes" pattern.
  const [displayOrder, setDisplayOrder] = useState<AdminOrder | null>(null);
  if (order && order !== displayOrder) {
    setDisplayOrder(order);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Close order details"
        tabIndex={-1}
        onClick={onClose}
        className={`fixed inset-0 z-50 cursor-default bg-charcoal/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        className={`font-grotesque fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-[28px] border-t border-charcoal/10 bg-background transition-transform duration-300 lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:h-full lg:max-h-none lg:w-[420px] lg:rounded-none lg:rounded-l-[28px] lg:border-t-0 lg:border-l dark:border-ivory/10 ${
          open ? "translate-y-0 lg:translate-x-0" : "translate-y-full lg:translate-y-0 lg:translate-x-full"
        }`}
      >
        {displayOrder && (
          <>
            <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5 dark:border-ivory/10">
              <div>
                <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                  Order details
                </p>
                <h2 className="mt-0.5 text-lg font-medium text-charcoal dark:text-ivory">
                  {displayOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="cursor-pointer rounded-full p-1.5 text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/60 dark:hover:bg-ivory/5 dark:hover:text-ivory"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-charcoal dark:text-ivory">
                    {displayOrder.contact.name}
                  </p>
                  <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                    {displayOrder.contact.email}
                  </p>
                  <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                    {new Date(displayOrder.createdAt).toLocaleString()}
                  </p>
                </div>
                <StatusBadge status={displayOrder.status} />
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium text-charcoal/50 uppercase dark:text-ivory/50">
                  Shipping address
                </p>
                <p className="mt-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
                  {displayOrder.shippingAddress.address1}
                  {displayOrder.shippingAddress.address2
                    ? `, ${displayOrder.shippingAddress.address2}`
                    : ""}
                  <br />
                  {displayOrder.shippingAddress.city},{" "}
                  {displayOrder.shippingAddress.postalCode}
                  <br />
                  {displayOrder.shippingAddress.country}
                </p>
                <p className="mt-1.5 text-xs text-charcoal/50 dark:text-ivory/50">
                  {displayOrder.contact.phone}
                </p>
              </div>

              <div className="mt-6">
                <p className="text-xs font-medium text-charcoal/50 uppercase dark:text-ivory/50">
                  {displayOrder.items.length}{" "}
                  {displayOrder.items.length === 1 ? "product" : "products"}
                </p>
                <ul className="mt-3 flex flex-col divide-y divide-charcoal/5 dark:divide-ivory/5">
                  {displayOrder.items.map((item) => (
                    <li key={item.productHref} className="flex items-center gap-3 py-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F5F5F5] dark:bg-ivory/5">
                        <Image
                          src={resolveStorefrontImage(item.image)}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-contain"
                        />
                        <span className="font-grotesque absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#225355] text-[10px] font-medium text-ivory">
                          {item.quantity}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-charcoal dark:text-ivory">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-charcoal/50 dark:text-ivory/50">
                          Qty {item.quantity} × {item.price}
                        </p>
                      </div>

                      <span className="shrink-0 text-sm font-medium text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                        {formatNTD(parsePrice(item.price) * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-charcoal/10 px-6 py-5 dark:border-ivory/10">
              {displayOrder.discountCode && (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-charcoal/60 dark:text-ivory/60">
                      Subtotal
                    </span>
                    <span className="text-charcoal/60 dark:text-ivory/60">
                      {formatNTD(displayOrder.subtotal)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="text-[#225355] dark:text-[#4FB3AB]">
                      {displayOrder.discountCode}
                    </span>
                    <span className="text-[#225355] dark:text-[#4FB3AB]">
                      -{formatNTD(displayOrder.discountAmount)}
                    </span>
                  </div>
                </>
              )}
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-medium text-charcoal dark:text-ivory">
                  Total
                </span>
                <span
                  className={`${simpleMichael.className} text-2xl text-charcoal dark:text-ivory`}
                >
                  {formatNTD(orderTotal(displayOrder))}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
