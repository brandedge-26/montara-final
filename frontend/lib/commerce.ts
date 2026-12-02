import { productPath, type Product } from "./data/products";

// Professional/custom-project items still carry price: null (see
// lib/data/products.ts — those are quote-based, not a shelf price). The
// backend's wishlist/order schemas require a non-empty price *string* per
// item regardless, so this is what stands in for the ones without one.
export const PRICE_PLACEHOLDER = "Pricing TBA";

export interface CommerceItem {
  productHref: string;
  name: string;
  image: string;
  price: string;
}

export interface OrderItem extends CommerceItem {
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  discountCode: string | null;
  discountAmount: number;
  contact: { name: string; email: string; phone: string };
  shippingAddress: {
    address1: string;
    address2: string;
    city: string;
    postalCode: string;
    country: string;
  };
  status: "Processing" | "Shipped" | "Delivered" | "Cancelled";
  createdAt: string;
}

export function commerceItem(p: Product, displayName: string): CommerceItem {
  return {
    productHref: productPath(p),
    name: displayName,
    image: `/assets/${p.asset}.webp`,
    price: typeof p.price === "number" ? formatPrice(p.price) : PRICE_PLACEHOLDER,
  };
}

// Mirrors the backend's own parsePrice (order.controller.js) so the
// checkout preview always agrees with what the server will actually charge.
export function parsePrice(price: string): number {
  const digits = price.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

export function formatPrice(amount: number): string {
  return `NT$${amount.toLocaleString()}`;
}
