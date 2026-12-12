import React from "react";
import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="py-16 px-4 text-center flex flex-col items-center gap-4 border-t border-b border-divider-line">
      <h3 className="font-headline text-headline-md text-on-surface">{title}</h3>
      <p className="font-body text-body-md text-on-surface-variant max-w-md">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="rounded-full bg-primary px-6 py-2.5 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button
          type="button"
          onClick={onAction}
          className="rounded-full bg-primary px-6 py-2.5 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
