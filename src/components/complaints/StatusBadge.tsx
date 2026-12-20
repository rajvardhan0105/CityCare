import type { ComplaintPriority, ComplaintStatus } from "@/types/complaint.types";
import { cn, getPriorityColorClass, getStatusColorClass } from "@/utils/helpers";

export function StatusBadge({ status, className }: { status: ComplaintStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", getStatusColorClass(status), className)}>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority, className }: { priority: ComplaintPriority; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", getPriorityColorClass(priority), className)}>
      {priority}
    </span>
  );
}
