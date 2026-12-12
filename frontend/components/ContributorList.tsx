import React from "react";
import Link from "next/link";
import { ProjectContributor } from "@/lib/api";

export function ContributorList({ contributors }: { contributors: ProjectContributor[] }) {
  if (!contributors || contributors.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
      {contributors.map((c) => (
        <div key={c.id} className="inline-flex items-baseline gap-1.5">
          {c.user_id ? (
            <Link
              href={`/students/${c.user_id}`}
              className="font-label text-label-md text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              {c.name}
            </Link>
          ) : (
            <span className="font-label text-label-md text-on-surface">{c.name}</span>
          )}
          <span className="font-body text-body-sm text-on-surface-variant">({c.role})</span>
        </div>
      ))}
    </div>
  );
}
