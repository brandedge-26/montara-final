"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import Pagination from "./Pagination";
import ConfirmDialog from "./ConfirmDialog";
import CustomerDetailPanel from "./CustomerDetailPanel";
import { usePageHeader } from "./PageHeaderContext";
import { getAvatarColor } from "@/lib/avatarColor";
import { api, ApiRequestError } from "@/lib/api";
import { formatNTD } from "@/lib/orders";
import type { AdminOrder } from "@/lib/orders";
import {
  enrichCustomers,
  type AdminCustomer,
  type EnrichedCustomer,
} from "@/lib/customers";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

const PAGE_SIZE = 8;

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function initials(name: string) {
  return name.trim().slice(0, 2).toUpperCase();
}

export default function CustomersContent() {
  const [customers, setCustomers] = useState<EnrichedCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<EnrichedCustomer | null>(null);
  const [detailCustomer, setDetailCustomer] = useState<EnrichedCustomer | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get<{ customers: AdminCustomer[] }>("/admin/customers"),
      api.get<{ orders: AdminOrder[] }>("/admin/orders"),
    ])
      .then(([customersData, ordersData]) => {
        if (!cancelled) {
          setCustomers(enrichCustomers(customersData.customers, ordersData.orders));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiRequestError
              ? err.message
              : "Couldn't load customers. Please try again.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = customers.filter((customer) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      customer.name.toLowerCase().includes(q) ||
      customer.email.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageCustomers = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    setPage(1);
  } else if (page > totalPages) {
    setPage(totalPages);
  }

  function goToPage(next: number) {
    setPage(Math.min(Math.max(next, 1), totalPages));
  }

  async function confirmDelete() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    setConfirmTarget(null);
    setActionError("");
    try {
      await api.delete(`/admin/customers/${target._id}`);
      setCustomers((prev) => prev.filter((c) => c._id !== target._id));
      if (detailCustomer?._id === target._id) setDetailCustomer(null);
    } catch (err) {
      setActionError(
        err instanceof ApiRequestError
          ? err.message
          : "Couldn't delete that customer.",
      );
    }
  }

  const subtitle = isLoading
    ? "Loading customers…"
    : `${customers.length} customer${customers.length === 1 ? "" : "s"}.`;
  usePageHeader("Customers", subtitle);

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1
          className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
        >
          Customers
        </h1>
        <p className="mt-2 text-sm text-charcoal/60 dark:text-ivory/60">
          {subtitle}
        </p>
      </div>

      {(loadError || actionError) && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-400/10 dark:text-red-400">
          {loadError || actionError}
        </p>
      )}

      <div className="relative mt-6 max-w-sm">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-charcoal/40 dark:text-ivory/40">
          <SearchIcon />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or email"
          className="w-full rounded-xl border-2 border-charcoal/15 bg-background py-2.5 pr-4 pl-10 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
        {/* Desktop / tablet table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal/10 text-xs text-charcoal/50 dark:border-ivory/10 dark:text-ivory/50">
                <th scope="col" className="px-6 py-3 font-medium">
                  Customer
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Location
                </th>
                <th scope="col" className="px-6 py-3 text-right font-medium">
                  Orders
                </th>
                <th scope="col" className="px-6 py-3 text-right font-medium">
                  Total spent
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Joined
                </th>
                <th scope="col" className="px-6 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageCustomers.map((customer) => (
                <tr
                  key={customer._id}
                  className="border-b border-charcoal/5 transition-colors last:border-0 hover:bg-charcoal/[0.03] dark:border-ivory/5 dark:hover:bg-ivory/[0.03]"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-medium text-ivory"
                        style={{ backgroundColor: getAvatarColor(customer._id) }}
                      >
                        {initials(customer.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-charcoal dark:text-ivory">
                          {customer.name}
                        </p>
                        <p className="truncate text-xs text-charcoal/50 dark:text-ivory/50">
                          {customer.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/70 dark:text-ivory/70">
                    {customer.location}
                  </td>
                  <td className="px-6 py-3.5 text-right text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                    {customer.ordersCount}
                  </td>
                  <td className="px-6 py-3.5 text-right text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                    {formatNTD(customer.totalSpent)}
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/50 dark:text-ivory/50">
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setDetailCustomer(customer)}
                        aria-label={`View customer ${customer.name}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                      >
                        <EyeIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(customer)}
                        aria-label={`Delete customer ${customer.name}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && pageCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-charcoal/50 dark:text-ivory/50"
                  >
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile card list */}
        <div className="flex flex-col divide-y divide-charcoal/5 lg:hidden dark:divide-ivory/5">
          {pageCustomers.map((customer) => (
            <div key={customer._id} className="flex flex-col gap-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-medium text-ivory"
                    style={{ backgroundColor: getAvatarColor(customer._id) }}
                  >
                    {initials(customer.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-charcoal dark:text-ivory">
                      {customer.name}
                    </p>
                    <p className="truncate text-xs text-charcoal/50 dark:text-ivory/50">
                      {customer.email}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setDetailCustomer(customer)}
                    aria-label={`View customer ${customer.name}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                  >
                    <EyeIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(customer)}
                    aria-label={`Delete customer ${customer.name}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F5F5F5] p-3 text-center dark:bg-ivory/5">
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase dark:text-ivory/50">
                    Orders
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                    {customer.ordersCount}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase dark:text-ivory/50">
                    Spent
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                    {formatNTD(customer.totalSpent)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase dark:text-ivory/50">
                    Joined
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal dark:text-ivory">
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                {customer.location}
              </p>
            </div>
          ))}
          {!isLoading && pageCustomers.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-charcoal/50 dark:text-ivory/50">
              No customers found.
            </p>
          )}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          itemLabel="customers"
          onPageChange={goToPage}
        />
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Delete this customer?"
        message={
          confirmTarget
            ? `${confirmTarget.name} (${confirmTarget.email}) and their orders, wishlist and reviews will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete customer"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />

      <CustomerDetailPanel
        customer={detailCustomer}
        onClose={() => setDetailCustomer(null)}
      />
    </div>
  );
}
