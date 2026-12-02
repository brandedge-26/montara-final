"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import StatusBadge from "./StatusBadge";
import { getAvatarColor } from "@/lib/avatarColor";
import { formatNTD, orderTotal } from "@/lib/orders";
import type { EnrichedCustomer } from "@/lib/customers";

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

function initials(name: string) {
  return name.trim().slice(0, 2).toUpperCase();
}

export default function CustomerDetailPanel({
  customer,
  onClose,
}: {
  customer: EnrichedCustomer | null;
  onClose: () => void;
}) {
  const open = customer !== null;

  // Keep showing the last customer while the panel slides closed (customer
  // goes null first) — adjusted during render, not in an effect.
  const [displayCustomer, setDisplayCustomer] = useState<EnrichedCustomer | null>(null);
  if (customer && customer !== displayCustomer) {
    setDisplayCustomer(customer);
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
        aria-label="Close customer details"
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
        {displayCustomer && (
          <>
            <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5 dark:border-ivory/10">
              <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                Customer details
              </p>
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
              <div className="flex items-center gap-3">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-medium text-ivory"
                  style={{ backgroundColor: getAvatarColor(displayCustomer._id) }}
                >
                  {initials(displayCustomer.name)}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-medium text-charcoal dark:text-ivory">
                    {displayCustomer.name}
                  </h2>
                  <p className="truncate text-xs text-charcoal/50 dark:text-ivory/50">
                    {displayCustomer.email}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-[#F5F5F5] p-3 text-center dark:bg-ivory/5">
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase dark:text-ivory/50">
                    Orders
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                    {displayCustomer.ordersCount}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase dark:text-ivory/50">
                    Spent
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                    {formatNTD(displayCustomer.totalSpent)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase dark:text-ivory/50">
                    Joined
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal dark:text-ivory">
                    {new Date(displayCustomer.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-charcoal/60 dark:text-ivory/60">
                {displayCustomer.location}
              </p>

              {displayCustomer.orders.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-medium text-charcoal/50 uppercase dark:text-ivory/50">
                    Recent orders
                  </p>
                  <ul className="mt-3 flex flex-col divide-y divide-charcoal/5 dark:divide-ivory/5">
                    {displayCustomer.orders.map((order) => (
                      <li
                        key={order._id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-charcoal dark:text-ivory">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <StatusBadge status={order.status} />
                          <span className="text-sm font-medium text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                            {formatNTD(orderTotal(order))}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-charcoal/10 px-6 py-5 dark:border-ivory/10">
              <span className="text-sm font-medium text-charcoal dark:text-ivory">
                Lifetime spend
              </span>
              <span
                className={`${simpleMichael.className} text-2xl text-charcoal dark:text-ivory`}
              >
                {formatNTD(displayCustomer.totalSpent)}
              </span>
            </div>
          </>
        )}
      </div>
    </>
  );
}
