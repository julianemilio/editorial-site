import { statusBadge } from "@/lib/admin/orders";

export default function StatusBadge({ status }: { status: string | null }) {
  const { label, className } = statusBadge(status);
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
