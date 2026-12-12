import React from "react";
import { formatStatusLabel } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  const dotColor =
    status === "completed"
      ? "bg-primary"
      : status === "in_progress"
      ? "bg-on-surface"
      : "bg-on-surface-variant";

  return (
    <span className="inline-flex items-center gap-2 font-label text-label-sm uppercase text-on-surface">
      <span className={`inline-block h-2 w-2 rounded-full ${dotColor}`} aria-hidden="true" />
      {formatStatusLabel(status)}
    </span>
  );
}
