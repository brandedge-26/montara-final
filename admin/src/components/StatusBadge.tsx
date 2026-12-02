import type { OrderStatus } from "@/lib/mockData";
import { STATUS_STYLES, STATUS_DOT } from "@/lib/orderStatus";

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[status]}`} />
      {status}
    </span>
  );
}
