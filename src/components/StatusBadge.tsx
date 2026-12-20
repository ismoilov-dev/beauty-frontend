import { isDark } from "../telegram/webapp";
import type { OrderStatus } from "../api/types";

const COLORS: Record<OrderStatus, [string, string]> = {
  new: ["#FFF3CD", "#5C4A00"], payment_review: ["#FFF3CD", "#5C4A00"],
  awaiting_payment: ["#DCEBFF", "#1E3A5F"],
  paid: ["#EDE4FF", "#3B2A66"], purchased: ["#EDE4FF", "#3B2A66"], shipped: ["#EDE4FF", "#3B2A66"], arrived: ["#EDE4FF", "#3B2A66"],
  delivered: ["#DFF5E1", "#1F4D2B"], cancelled: ["#ECECEC", "#3A3A3A"],
};

export function StatusBadge({ status, label, large = false }: { status: OrderStatus; label: string; large?: boolean }) {
  const [light, dark] = COLORS[status];
  return (
    <span
      className={`inline-block rounded-full text-text ${large ? "px-4 py-1.5 text-base" : "px-3 py-1 text-small"}`}
      style={{ background: isDark() ? dark : light }}
    >
      {label}
    </span>
  );
}
