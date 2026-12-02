import { orderTotal, type AdminOrder } from "./orders";

export type AdminCustomer = {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
};

// Orders/spend aren't stored on the User — derived client-side by joining
// against the already-fetched orders list (no extra backend round trip).
export type EnrichedCustomer = AdminCustomer & {
  orders: AdminOrder[];
  ordersCount: number;
  totalSpent: number;
  location: string;
};

function isCounted(order: AdminOrder) {
  return order.status !== "Cancelled";
}

export function enrichCustomers(
  customers: AdminCustomer[],
  orders: AdminOrder[],
): EnrichedCustomer[] {
  return customers.map((customer) => {
    const theirOrders = orders.filter((o) => o.user?._id === customer._id);
    const counted = theirOrders.filter(isCounted);
    const latest = theirOrders[0]; // orders are already sorted newest-first

    return {
      ...customer,
      orders: theirOrders,
      ordersCount: theirOrders.length,
      totalSpent: counted.reduce((sum, o) => sum + orderTotal(o), 0),
      location: latest
        ? `${latest.shippingAddress.city}, ${latest.shippingAddress.country}`
        : "—",
    };
  });
}
