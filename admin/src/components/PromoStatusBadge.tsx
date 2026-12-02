import type { PromoStatus } from "@/lib/mockData";
import { PROMO_STATUS_STYLES, PROMO_STATUS_DOT } from "@/lib/promoStatus";

export default function PromoStatusBadge({ status }: { status: PromoStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${PROMO_STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${PROMO_STATUS_DOT[status]}`} />
      {status}
    </span>
  );
}
