export type AdminOrderStatus = "Processing" | "Shipped" | "Delivered" | "Cancelled";

export type AdminOrderItem = {
  productHref: string;
  name: string;
  image: string;
  price: string; // already-formatted snapshot, e.g. "NT$540"
  quantity: number;
};

export type AdminOrder = {
  _id: string;
  orderNumber: string;
  user: { _id: string; name: string; email: string } | null;
  items: AdminOrderItem[];
  subtotal: number;
  discountCode: string | null;
  discountAmount: number;
  status: AdminOrderStatus;
  contact: { name: string; email: string; phone: string };
  shippingAddress: {
    address1: string;
    address2: string;
    city: string;
    postalCode: string;
    country: string;
  };
  createdAt: string;
};

// Orders are placed in NT$ (see frontend's CartContext.formatPrice) — the
// mock dashboard's formatCurrency formats USD, which would misrepresent
// real order totals.
export function formatNTD(amount: number): string {
  return `NT$${amount.toLocaleString()}`;
}

// What was actually collected — subtotal minus any applied promo discount.
export function orderTotal(order: Pick<AdminOrder, "subtotal" | "discountAmount">): number {
  return order.subtotal - order.discountAmount;
}

export function parsePrice(price: string): number {
  const digits = price.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

export function formatCompactNTD(amount: number): string {
  const compact = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
  return `NT$${compact}`;
}
