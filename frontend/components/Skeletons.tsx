import React from "react";

export function ProjectRowSkeleton() {
  return (
    <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg animate-pulse border-b border-divider-line">
      <div className="lg:col-span-4 flex flex-col gap-3">
        <div className="h-3 w-40 bg-surface-container" />
        <div className="h-7 w-64 bg-surface-container" />
        <div className="h-4 w-24 bg-surface-container" />
      </div>
      <div className="lg:col-span-5 flex flex-col gap-3">
        <div className="h-4 w-full bg-surface-container" />
        <div className="h-4 w-5/6 bg-surface-container" />
        <div className="flex gap-2">
          <div className="h-5 w-16 bg-surface-container" />
          <div className="h-5 w-16 bg-surface-container" />
        </div>
      </div>
      <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-4">
        <div className="h-4 w-32 bg-surface-container" />
        <div className="h-4 w-24 bg-surface-container" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-divider-line">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-8 border-r border-b border-divider-line flex flex-col gap-4 animate-pulse"
        >
          <div className="h-4 w-24 bg-surface-container" />
          <div className="h-7 w-48 bg-surface-container" />
          <div className="h-4 w-full bg-surface-container" />
        </div>
      ))}
    </div>
  );
}
