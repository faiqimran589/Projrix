"use client";

import React from "react";
import { DepartmentMini, Technology, University } from "@/lib/api";
import { PROJECT_CATEGORIES, PROJECT_STATUSES, SEMESTERS } from "@/lib/constants";

export interface FilterState {
  q: string;
  university_id: string;
  department_id: string;
  semester: string;
  category: string;
  technology: string;
  status: string;
  sort: string;
}

interface FilterPanelProps {
  filters: FilterState;
  universities: University[];
  departments: DepartmentMini[];
  technologies: Technology[];
  onChange: (key: keyof FilterState, value: string) => void;
  onReset: () => void;
  hideUniversityFilter?: boolean;
}

export function FilterPanel({
  filters,
  universities,
  departments,
  technologies,
  onChange,
  onReset,
  hideUniversityFilter = false,
}: FilterPanelProps) {
  return (
    <section className="w-full border-b border-divider-line bg-surface-container">
      <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-8 gap-gutter-md items-end">
          {!hideUniversityFilter && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                University
              </span>
              <select
                value={filters.university_id}
                onChange={(e) => onChange("university_id", e.target.value)}
                className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="">All</option>
                {universities.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Department
            </span>
            <select
              value={filters.department_id}
              onChange={(e) => onChange("department_id", e.target.value)}
              className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">All</option>
              {departments.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Semester
            </span>
            <select
              value={filters.semester}
              onChange={(e) => onChange("semester", e.target.value)}
              className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">All</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={String(s)}>
                  Semester {s}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Category
            </span>
            <select
              value={filters.category}
              onChange={(e) => onChange("category", e.target.value)}
              className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">All</option>
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Technology
            </span>
            <select
              value={filters.technology}
              onChange={(e) => onChange("technology", e.target.value)}
              className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">All</option>
              {technologies.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Status
            </span>
            <select
              value={filters.status}
              onChange={(e) => onChange("status", e.target.value)}
              className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">All</option>
              {PROJECT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-primary">
              Sort By
            </span>
            <select
              value={filters.sort}
              onChange={(e) => onChange("sort", e.target.value)}
              className="rounded border border-on-surface bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
              <option value="most_viewed">Most Viewed</option>
            </select>
          </label>

          <div className="flex items-end pb-1.5">
            <button
              type="button"
              onClick={onReset}
              className="font-label text-label-md text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              Reset filters
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
