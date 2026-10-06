import { cn } from "@/lib/utils";
import { statusLabel, type RequestStatus } from "@/lib/brand";

const STYLE: Record<RequestStatus, string> = {
  PENDING: "bg-muted text-muted-foreground",
  REVIEWING: "bg-accent text-accent-foreground",
  APPROVED: "bg-inverse text-inverse-foreground",
  IN_PROGRESS: "bg-primary/15 text-primary",
  COMPLETED: "bg-primary text-primary-foreground",
  REJECTED: "bg-destructive/15 text-destructive",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={cn("inline-block rounded px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider", STYLE[status])}>{statusLabel(status)}</span>;
}
