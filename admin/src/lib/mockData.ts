export type Stat = {
  key: string;
  label: string;
  value: number;
  format: "currency" | "number";
  deltaPct: number;
  period: string;
};

export const STATS: Stat[] = [
  {
    key: "revenue",
    label: "Revenue",
    value: 48230,
    format: "currency",
    deltaPct: 12.4,
    period: "vs last 30 days",
  },
  {
    key: "orders",
    label: "Orders",
    value: 312,
    format: "number",
    deltaPct: 8.1,
    period: "vs last 30 days",
  },
  {
    key: "customers",
    label: "Customers",
    value: 1204,
    format: "number",
    deltaPct: 3.6,
    period: "vs last 30 days",
  },
  {
    key: "aov",
    label: "Avg. order value",
    value: 154.6,
    format: "currency",
    deltaPct: -2.1,
    period: "vs last 30 days",
  },
];

export type RevenuePoint = { date: string; value: number };

export const REVENUE_SERIES: RevenuePoint[] = [
  { date: "Oct 14", value: 2180 },
  { date: "Oct 15", value: 2420 },
  { date: "Oct 16", value: 1960 },
  { date: "Oct 17", value: 2650 },
  { date: "Oct 18", value: 3080 },
  { date: "Oct 19", value: 2940 },
  { date: "Oct 20", value: 3360 },
  { date: "Oct 21", value: 3120 },
  { date: "Oct 22", value: 3680 },
  { date: "Oct 23", value: 3510 },
  { date: "Oct 24", value: 4080 },
  { date: "Oct 25", value: 3870 },
  { date: "Oct 26", value: 4360 },
  { date: "Oct 27", value: 4780 },
];

export type OrderStatus = "Processing" | "Shipped" | "Delivered" | "Cancelled";

export type OrderItem = {
  name: string;
  image: string;
  qty: number;
  price: number;
};

type OrderBase = {
  id: string;
  customer: string;
  date: string;
  status: OrderStatus;
  total: number;
};

export type Order = OrderBase & { items: OrderItem[] };

const ITEM_POOL: { name: string; image: string }[] = [
  { name: "Himalayan Bath Salt 500g", image: "/products/bath-salt.jpg" },
  { name: "Montara Luxury Wellness Box", image: "/products/wellness-gift-box.jpg" },
  { name: "Himalayan Massage Stone", image: "/products/massage-stone.jpg" },
  { name: "Himalayan Pink Salt Fine 500g", image: "/products/pink-salt-fine.jpg" },
  { name: "Himalayan Pink Salt Grinder 200g", image: "/products/pink-salt-fine.jpg" },
  { name: "Himalayan Pink Salt Coarse", image: "/products/pink-salt-fine.jpg" },
  { name: "Himalayan Foot Soak", image: "/products/bath-body.jpg" },
  { name: "Himalayan Salt Candle Holder", image: "/products/home-wellness.jpg" },
];

function buildItems(order: OrderBase): OrderItem[] {
  const seed = parseInt(order.id.replace(/\D/g, ""), 10) || 1;
  const count = (seed % 3) + 1;
  const products = Array.from(
    { length: count },
    (_, i) => ITEM_POOL[(seed + i * 5) % ITEM_POOL.length],
  );
  const quantities = products.map((_, i) => ((seed + i * 3) % 2) + 1);
  const weights = products.map((_, i) => ((seed + i * 7) % 5) + 2);
  const weightSum = weights.reduce((a, b) => a + b, 0);

  let allocated = 0;
  return products.map((product, i) => {
    const isLast = i === products.length - 1;
    const lineTotal = isLast
      ? Math.round((order.total - allocated) * 100) / 100
      : Math.round(((weights[i] / weightSum) * order.total) * 100) / 100;
    allocated += lineTotal;
    const qty = quantities[i];
    const price = Math.round((lineTotal / qty) * 100) / 100;
    return { name: product.name, image: product.image, qty, price };
  });
}

function attachItems(order: OrderBase): Order {
  return { ...order, items: buildItems(order) };
}

const RECENT_ORDERS_BASE: OrderBase[] = [
  { id: "#MT-10482", customer: "Amara Whitfield", date: "Oct 27, 2026", status: "Delivered", total: 184.0 },
  { id: "#MT-10481", customer: "Julian Soto", date: "Oct 27, 2026", status: "Processing", total: 96.5 },
  { id: "#MT-10480", customer: "Priya Nandakumar", date: "Oct 26, 2026", status: "Shipped", total: 312.0 },
  { id: "#MT-10479", customer: "Felix Bergström", date: "Oct 26, 2026", status: "Delivered", total: 58.0 },
  { id: "#MT-10478", customer: "Noor Al-Sayed", date: "Oct 25, 2026", status: "Cancelled", total: 142.0 },
  { id: "#MT-10477", customer: "Grace Donnelly", date: "Oct 25, 2026", status: "Shipped", total: 220.0 },
  { id: "#MT-10476", customer: "Marcus Lindqvist", date: "Oct 24, 2026", status: "Delivered", total: 77.5 },
  { id: "#MT-10475", customer: "Ines Tavares", date: "Oct 24, 2026", status: "Processing", total: 164.0 },
];

const MORE_FIRST_NAMES = [
  "Leo", "Sofia", "Kenji", "Elena", "Omar", "Maya", "Theo", "Ingrid",
  "Diego", "Anya", "Rafael", "Clara", "Nadia", "Oscar", "Lily", "Hassan",
  "Freya", "Marco",
];
const MORE_LAST_NAMES = [
  "Moreau", "Castillo", "Takahashi", "Petrova", "Haddad", "Singh",
  "Larsen", "Berg", "Ramirez", "Kowalski", "Silva", "Dubois", "Haidari",
  "Novak", "Chen", "Mansour", "Lindgren", "Ricci",
];
const STATUS_CYCLE: OrderStatus[] = [
  "Delivered", "Shipped", "Processing", "Delivered", "Cancelled", "Shipped",
];

const OLDER_ORDERS_BASE: OrderBase[] = Array.from({ length: 18 }, (_, i) => {
  const first = MORE_FIRST_NAMES[i % MORE_FIRST_NAMES.length];
  const last = MORE_LAST_NAMES[(i * 5) % MORE_LAST_NAMES.length];
  const status = STATUS_CYCLE[i % STATUS_CYCLE.length];
  const day = 23 - i;
  const total = Math.round((48 + ((i * 41) % 360) + (i % 4) * 12.5) * 100) / 100;
  return {
    id: `#MT-${(10474 - i).toString()}`,
    customer: `${first} ${last}`,
    date: `Oct ${day.toString().padStart(2, "0")}, 2026`,
    status,
    total,
  };
});

export const RECENT_ORDERS: Order[] = RECENT_ORDERS_BASE.map(attachItems);
const OLDER_ORDERS: Order[] = OLDER_ORDERS_BASE.map(attachItems);

export const ALL_ORDERS: Order[] = [...RECENT_ORDERS, ...OLDER_ORDERS];

export type Customer = {
  id: string;
  name: string;
  email: string;
  location: string;
  ordersCount: number;
  totalSpent: number;
  joinedDate: string;
};

const CITIES = [
  "Lahore, PK", "Dubai, AE", "Toronto, CA", "London, UK", "Singapore, SG",
  "Sydney, AU", "Berlin, DE", "Tokyo, JP", "New York, US", "Paris, FR",
  "Austin, US", "Seoul, KR",
];

const JOIN_MONTHS = [
  "Oct 2026", "Sep 2026", "Aug 2026", "Jul 2026", "Jun 2026", "May 2026",
  "Apr 2026", "Mar 2026", "Feb 2026", "Jan 2026", "Dec 2025", "Nov 2025",
  "Oct 2025", "Sep 2025", "Aug 2025", "Jul 2025", "Jun 2025", "May 2025",
];

function buildEmail(name: string): string {
  const handle = name
    .toLowerCase()
    .replace(/[^a-z\s-]/g, "")
    .trim()
    .split(/\s+/)
    .join(".");
  return `${handle}@example.com`;
}

const CUSTOMER_NAMES = [
  ...RECENT_ORDERS_BASE.map((o) => o.customer),
  ...OLDER_ORDERS_BASE.map((o) => o.customer),
];

export const CUSTOMERS: Customer[] = CUSTOMER_NAMES.map((name, i) => {
  const seed = i + 1;
  const ordersCount = ((seed * 7) % 11) + 1;
  const avgOrder = 60 + ((seed * 23) % 220);
  const totalSpent = Math.round(ordersCount * avgOrder * 100) / 100;
  return {
    id: `CUST-${(1000 + seed).toString()}`,
    name,
    email: buildEmail(name),
    location: CITIES[(seed * 3) % CITIES.length],
    ordersCount,
    totalSpent,
    joinedDate: JOIN_MONTHS[(seed * 5) % JOIN_MONTHS.length],
  };
});

export type Product = {
  name: string;
  category: string;
  unitsSold: number;
  revenue: number;
};

export const TOP_PRODUCTS: Product[] = [
  { name: "Montara Luxury Wellness Box", category: "Gifts", unitsSold: 156, revenue: 14040 },
  { name: "Himalayan Bath Salt 500g", category: "Bath & Body", unitsSold: 428, revenue: 8988 },
  { name: "Himalayan Massage Stone", category: "Massage & Spa", unitsSold: 203, revenue: 7105 },
  { name: "Himalayan Pink Salt Fine 500g", category: "Culinary", unitsSold: 512, revenue: 6144 },
  { name: "Himalayan Pink Salt Grinder 200g", category: "Culinary", unitsSold: 287, revenue: 4305 },
  { name: "Himalayan Pink Salt Coarse", category: "Culinary", unitsSold: 198, revenue: 2772 },
];

export type Review = {
  id: string;
  product: { name: string; image: string };
  author: string;
  rating: number;
  comment: string;
  date: string;
};

const REVIEW_COMMENTS = [
  "Absolutely love this — it's become part of my daily ritual.",
  "Great quality, arrived well packaged and smells incredible.",
  "Good product overall, though shipping took a little longer than expected.",
  "This exceeded my expectations, will definitely repurchase.",
  "Nice texture and the scent is subtle, not overpowering.",
  "Decent, but I expected a bit more for the price.",
  "My whole family uses this now — highly recommend.",
  "Perfect gift, the packaging alone makes it feel premium.",
  "Works as described, nothing fancy but does the job well.",
  "Been using this for a month and already notice the difference.",
];

const REVIEW_RATINGS = [5, 5, 4, 5, 4, 3, 5, 4, 5, 2, 4, 5];

export const REVIEWS: Review[] = Array.from({ length: 24 }, (_, i) => {
  const seed = i + 1;
  const product = ITEM_POOL[(seed * 3) % ITEM_POOL.length];
  const first = MORE_FIRST_NAMES[(seed * 2) % MORE_FIRST_NAMES.length];
  const last = MORE_LAST_NAMES[(seed * 9) % MORE_LAST_NAMES.length];
  const day = 27 - (seed % 26);
  return {
    id: `REV-${(2000 + seed).toString()}`,
    product: { name: product.name, image: product.image },
    author: `${first} ${last}`,
    rating: REVIEW_RATINGS[seed % REVIEW_RATINGS.length],
    comment: REVIEW_COMMENTS[seed % REVIEW_COMMENTS.length],
    date: `Oct ${day.toString().padStart(2, "0")}, 2026`,
  };
});

export type NotificationType =
  | "order_placed"
  | "order_cancelled"
  | "contact"
  | "rfq";

export type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  date: string;
};

const CONTACT_NOTIFS: { name: string; topic: string; message: string }[] = [
  { name: "Harriet Blackwood", topic: "General inquiry", message: "Wanted to ask about restocking the Himalayan Bath Salt in bulk sizes." },
  { name: "Samuel Osei", topic: "Order support", message: "My order #MT-10471 arrived with a cracked lid, requesting a replacement." },
  { name: "Lucia Fernandez", topic: "Wholesale & business", message: "Interested in stocking Montara products across our 6 spa locations." },
  { name: "Tobias Lindholm", topic: "Press & partnerships", message: "Writing a feature on mineral wellness brands, would love a product sample." },
  { name: "Amina Yusuf", topic: "General inquiry", message: "Asking whether the massage stones are safe for sensitive skin." },
  { name: "Connor Walsh", topic: "Order support", message: "Needs an invoice copy for order #MT-10465 for expense reporting." },
];

const RFQ_NOTIFS: { company: string; project: string; message: string }[] = [
  { company: "Azure Horizon Spa Group", project: "Salt Wall — Lobby Installation", message: "Requesting a quote for a 12m² salt wall panel for a new hotel lobby." },
  { company: "Meridian Wellness Resorts", project: "Hotel Amenities Program", message: "Looking for pricing on branded bath salt amenity sets for 200 rooms." },
  { company: "Birchwood Culinary Co.", project: "Private Label Salt Grinders", message: "Requesting a quote for custom-branded salt grinders, 5,000 unit run." },
  { company: "Solace Retreat Centers", project: "Meditation Room Salt Bricks", message: "Interested in a quote for salt brick walls across 3 meditation rooms." },
  { company: "Northgate Restaurant Group", project: "Cooking Salt Plates", message: "Requesting bulk pricing on Himalayan salt cooking plates for 8 locations." },
  { company: "Juniper & Sage Day Spa", project: "Gift Set Private Label", message: "Would like a quote for custom wellness gift boxes under our own label." },
];

function buildOrderNotifications(): Notification[] {
  const placed = ALL_ORDERS.filter((o) => o.status !== "Cancelled")
    .slice(0, 10)
    .map((order, i) => ({
      id: `NOTE-ORD-${order.id.replace(/\D/g, "")}`,
      type: "order_placed" as NotificationType,
      title: `New order ${order.id}`,
      message: `${order.customer} placed an order for ${formatCurrency(order.total)}.`,
      read: i >= 3,
      date: order.date,
    }));

  const cancelled = ALL_ORDERS.filter((o) => o.status === "Cancelled").map(
    (order, i) => ({
      id: `NOTE-CAN-${order.id.replace(/\D/g, "")}`,
      type: "order_cancelled" as NotificationType,
      title: `Order ${order.id} cancelled`,
      message: `${order.customer}'s order for ${formatCurrency(order.total)} was cancelled.`,
      read: i >= 1,
      date: order.date,
    }),
  );

  return [...placed, ...cancelled];
}

function buildContactNotifications(): Notification[] {
  return CONTACT_NOTIFS.map((entry, i) => ({
    id: `NOTE-CON-${(300 + i).toString()}`,
    type: "contact" as NotificationType,
    title: `New contact message — ${entry.topic}`,
    message: `${entry.name}: ${entry.message}`,
    read: i >= 2,
    date: `Oct ${(26 - i * 2).toString().padStart(2, "0")}, 2026`,
  }));
}

function buildRfqNotifications(): Notification[] {
  return RFQ_NOTIFS.map((entry, i) => ({
    id: `NOTE-RFQ-${(400 + i).toString()}`,
    type: "rfq" as NotificationType,
    title: `RFQ — ${entry.project}`,
    message: `${entry.company}: ${entry.message}`,
    read: i >= 2,
    date: `Oct ${(25 - i * 2).toString().padStart(2, "0")}, 2026`,
  }));
}

export const NOTIFICATIONS: Notification[] = [
  ...buildOrderNotifications(),
  ...buildContactNotifications(),
  ...buildRfqNotifications(),
].sort((a, b) => (a.date < b.date ? 1 : -1));

export type PromoStatus = "Active" | "Scheduled" | "Expired" | "Disabled";
export type PromoType = "Percentage" | "Fixed amount";

export type PromoCode = {
  id: string;
  code: string;
  type: PromoType;
  value: number;
  status: PromoStatus;
  usageCount: number;
  usageLimit: number | null;
  expiresAt: string;
};

const PROMO_CODE_NAMES = [
  "WELCOME10", "SALT20", "FREESHIP", "VIP15", "SUMMER25", "WHOLESALE10",
  "GIFT5", "LOYALTY20", "FLASH30", "BUNDLE15", "FIRSTORDER10", "REFER10",
  "SPA20", "BLACKFRIDAY30", "NEWYEAR15", "STUDENT10", "BIRTHDAY20",
  "RESTOCK10", "SALTLOVER15", "PREMIUM25",
];

const PROMO_STATUS_CYCLE: PromoStatus[] = [
  "Active", "Active", "Scheduled", "Expired", "Disabled", "Active",
];
const PROMO_MONTHS = ["Nov", "Dec", "Jan", "Feb", "Mar"];

export const PROMO_CODES: PromoCode[] = PROMO_CODE_NAMES.map((code, i) => {
  const seed = i + 1;
  const type: PromoType = i % 2 === 0 ? "Percentage" : "Fixed amount";
  const value = type === "Percentage"
    ? [10, 15, 20, 25, 30, 5][i % 6]
    : [5, 10, 15, 20, 25][i % 5];
  const status = PROMO_STATUS_CYCLE[i % PROMO_STATUS_CYCLE.length];
  const hasLimit = seed % 4 !== 0;
  const usageLimit = hasLimit ? ((seed * 13) % 150) + 50 : null;
  const usageCount = usageLimit
    ? Math.min(usageLimit, (seed * 17) % (usageLimit + 1))
    : (seed * 23) % 400;
  const day = ((seed * 5) % 27) + 1;
  const month = PROMO_MONTHS[seed % PROMO_MONTHS.length];
  return {
    id: `PROMO-${(5000 + seed).toString()}`,
    code,
    type,
    value,
    status,
    usageCount,
    usageLimit,
    expiresAt: `${month} ${day.toString().padStart(2, "0")}, 2026`,
  };
});

export function formatPromoValue(promo: Pick<PromoCode, "type" | "value">): string {
  return promo.type === "Percentage"
    ? `${promo.value}% off`
    : `${formatCurrency(promo.value)} off`;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatCompact(value: number, isCurrency: boolean): string {
  const compact = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
  return isCurrency ? `$${compact}` : compact;
}
