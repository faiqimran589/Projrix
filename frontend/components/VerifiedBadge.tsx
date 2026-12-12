import React from "react";
import { ShieldCheck } from "lucide-react";

export function VerifiedBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      title="Verified Pakistani university email (.edu.pk)"
      className="inline-flex items-center gap-1 bg-primary-tint border border-primary/25 px-2 py-0.5 font-label text-label-sm uppercase text-primary"
    >
      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {compact ? "Verified" : "Verified .edu.pk"}
    </span>
  );
}
