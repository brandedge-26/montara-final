"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import StatusSelect from "./StatusSelect";
import StatusFilterDropdown from "./StatusFilterDropdown";
import Pagination from "./Pagination";
import ConfirmDialog from "./ConfirmDialog";
import OrderDetailPanel from "./OrderDetailPanel";
import { usePageHeader } from "./PageHeaderContext";
import { api, ApiRequestError } from "@/lib/api";
import { formatNTD, orderTotal, type AdminOrder, type AdminOrderStatus } from "@/lib/orders";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

const PAGE_SIZE = 8;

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

function EyeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export default function OrdersContent() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<AdminOrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<AdminOrder | null>(null);
  const [detailOrder, setDetailOrder] = useState<AdminOrder | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ orders: AdminOrder[] }>("/admin/orders")
      .then((data) => {
        if (!cancelled) setOrders(data.orders);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiRequestError
              ? err.message
              : "Couldn't load orders. Please try again.",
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

  const filteredOrders = orders.filter((order) => {
    if (statusFilter !== "all" && order.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      order.orderNumber.toLowerCase().includes(q) ||
      (order.user?.name ?? "").toLowerCase().includes(q) ||
      (order.user?.email ?? "").toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const pageOrders = filteredOrders.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  // Clamp the page during render (not an effect) whenever filtering shrinks
  // the result set below the current page.
  const [lastFilterKey, setLastFilterKey] = useState(`${query}|${statusFilter}`);
  const filterKey = `${query}|${statusFilter}`;
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setPage(1);
  } else if (page > totalPages) {
    setPage(totalPages);
  }

  function goToPage(next: number) {
    setPage(Math.min(Math.max(next, 1), totalPages));
  }

  async function handleStatusChange(order: AdminOrder, status: AdminOrderStatus) {
    setActionError("");
    try {
      const data = await api.patch<{ order: AdminOrder }>(
        `/admin/orders/${order._id}/status`,
        { status },
      );
      setOrders((prev) => prev.map((o) => (o._id === order._id ? data.order : o)));
      setDetailOrder((prev) => (prev?._id === order._id ? data.order : prev));
    } catch (err) {
      setActionError(
        err instanceof ApiRequestError
          ? err.message
          : "Couldn't update that order's status.",
      );
    }
  }

  async function confirmDelete() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    setConfirmTarget(null);
    setActionError("");
    try {
      await api.delete(`/admin/orders/${target._id}`);
      setOrders((prev) => prev.filter((o) => o._id !== target._id));
      if (detailOrder?._id === target._id) setDetailOrder(null);
    } catch (err) {
      setActionError(
        err instanceof ApiRequestError
          ? err.message
          : "Couldn't delete that order.",
      );
    }
  }

  const subtitle = isLoading
    ? "Loading orders…"
    : `${orders.length} order${orders.length === 1 ? "" : "s"} placed.`;
  usePageHeader("Orders", subtitle);

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1
          className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
        >
          Orders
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

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-charcoal/40 dark:text-ivory/40">
            <SearchIcon />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by order number or customer"
            className="w-full rounded-xl border-2 border-charcoal/15 bg-background py-2.5 pr-4 pl-10 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
          />
        </div>

        <StatusFilterDropdown value={statusFilter} onChange={setStatusFilter} />
      </div>

      <div className="mt-6 rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
        {/* Desktop / tablet table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal/10 text-xs text-charcoal/50 dark:border-ivory/10 dark:text-ivory/50">
                <th scope="col" className="px-6 py-3 font-medium">
                  Order
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Customer
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-right font-medium">
                  Total
                </th>
                <th scope="col" className="px-6 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageOrders.map((order) => (
                <tr
                  key={order._id}
                  className="border-b border-charcoal/5 transition-colors last:border-0 hover:bg-charcoal/[0.03] dark:border-ivory/5 dark:hover:bg-ivory/[0.03]"
                >
                  <td className="px-6 py-3.5 font-medium text-charcoal dark:text-ivory">
                    {order.orderNumber}
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/70 dark:text-ivory/70">
                    {order.user?.name ?? "—"}
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/50 dark:text-ivory/50">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusSelect
                      value={order.status}
                      onChange={(status) => handleStatusChange(order, status)}
                    />
                  </td>
                  <td className="px-6 py-3.5 text-right text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                    {formatNTD(orderTotal(order))}
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setDetailOrder(order)}
                        aria-label={`View order ${order.orderNumber}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                      >
                        <EyeIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(order)}
                        aria-label={`Delete order ${order.orderNumber}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && pageOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-charcoal/50 dark:text-ivory/50"
                  >
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile card list */}
        <div className="flex flex-col divide-y divide-charcoal/5 lg:hidden dark:divide-ivory/5">
          {pageOrders.map((order) => (
            <div key={order._id} className="flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-charcoal dark:text-ivory">
                  {order.orderNumber}
                </span>
                <div className="flex items-center gap-1">
                  <StatusSelect
                    value={order.status}
                    onChange={(status) => handleStatusChange(order, status)}
                  />
                  <button
                    type="button"
                    onClick={() => setDetailOrder(order)}
                    aria-label={`View order ${order.orderNumber}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                  >
                    <EyeIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(order)}
                    aria-label={`Delete order ${order.orderNumber}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
              <p className="text-sm text-charcoal/70 dark:text-ivory/70">
                {order.user?.name ?? "—"}
              </p>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-charcoal/50 dark:text-ivory/50">
                  {new Date(order.createdAt).toLocaleDateString()}
                </span>
                <span className="text-sm font-semibold text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                  {formatNTD(orderTotal(order))}
                </span>
              </div>
            </div>
          ))}
          {!isLoading && pageOrders.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-charcoal/50 dark:text-ivory/50">
              No orders found.
            </p>
          )}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filteredOrders.length}
          pageSize={PAGE_SIZE}
          itemLabel="orders"
          onPageChange={goToPage}
        />
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Delete this order?"
        message={
          confirmTarget
            ? `Order ${confirmTarget.orderNumber} from ${confirmTarget.user?.name ?? "this customer"} will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete order"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />

      <OrderDetailPanel order={detailOrder} onClose={() => setDetailOrder(null)} />
    </div>
  );
}
