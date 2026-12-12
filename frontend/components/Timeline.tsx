import React from "react";
import { ProjectUpdateItem } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export function Timeline({ updates }: { updates: ProjectUpdateItem[] }) {
  if (!updates || updates.length === 0) {
    return (
      <p className="font-body text-body-md text-on-surface-variant py-4">
        No development updates logged yet.
      </p>
    );
  }

  return (
    <div className="relative pl-6 border-l border-divider-line flex flex-col gap-8">
      {updates.map((upd) => (
        <article key={upd.id} className="relative flex flex-col gap-2">
          <span
            className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary border-2 border-surface"
            aria-hidden="true"
          />
          <span className="font-label text-label-sm uppercase text-primary">
            {formatDate(upd.created_at)}
          </span>
          <h3 className="font-headline text-headline-sm text-on-surface">{upd.title}</h3>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            {upd.body}
          </p>
          {upd.image_url && (
            <img
              src={upd.image_url}
              alt={upd.title}
              className="mt-2 max-h-64 w-auto object-cover border border-divider-line"
            />
          )}
        </article>
      ))}
    </div>
  );
}
