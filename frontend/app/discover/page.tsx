"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import {
  apiFetch,
  DepartmentMini,
  PaginatedProjects,
  PlatformStats,
  ProjectListItem,
  Technology,
  University,
} from "@/lib/api";
import { PROJECT_STATUSES, SEMESTERS } from "@/lib/constants";
import { useAuth } from "@/lib/auth-context";
import { FilterPanel, FilterState } from "@/components/FilterPanel";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectRowSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";

const DEFAULT_FILTERS: FilterState = {
  q: "",
  university_id: "",
  department_id: "",
  semester: "",
  category: "",
  technology: "",
  status: "",
  sort: "latest",
};

function DiscoverContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [filters, setFilters] = useState<FilterState>(() => ({
    q: searchParams.get("q") || "",
    university_id: searchParams.get("university_id") || "",
    department_id: searchParams.get("department_id") || "",
    semester: searchParams.get("semester") || "",
    category: searchParams.get("category") || "",
    technology: searchParams.get("technology") || "",
    status: searchParams.get("status") || "",
    sort: searchParams.get("sort") || "latest",
  }));

  const [page, setPage] = useState<number>(() => {
    const p = Number(searchParams.get("page") || "1");
    return Number.isFinite(p) && p >= 1 ? p : 1;
  });

  const [universities, setUniversities] = useState<University[]>([]);
  const [departments, setDepartments] = useState<DepartmentMini[]>([]);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [data, setData] = useState<PaginatedProjects | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // "Same semester, other universities"
  const [peerSemester, setPeerSemester] = useState<number>(6);
  const [peerProjects, setPeerProjects] = useState<ProjectListItem[]>([]);

  useEffect(() => {
    if (user?.semester) {
      setPeerSemester(user.semester);
    }
  }, [user]);

  useEffect(() => {
    Promise.all([
      apiFetch<University[]>("/meta/universities"),
      apiFetch<Technology[]>("/meta/technologies"),
      apiFetch<PlatformStats>("/stats"),
    ])
      .then(([unis, techs, st]) => {
        setUniversities(unis);
        setTechnologies(techs);
        setStats(st);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const q = filters.university_id ? `?university_id=${filters.university_id}` : "";
    apiFetch<DepartmentMini[]>(`/meta/departments${q}`)
      .then(setDepartments)
      .catch(() => setDepartments([]));
  }, [filters.university_id]);

  // Sync URL query params
  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && !(k === "sort" && v === "latest")) params.set(k, v);
    });
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    router.replace(qs ? `/discover?${qs}` : "/discover", { scroll: false });
  }, [filters, page, router]);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.q.trim()) params.set("q", filters.q.trim());
      if (filters.university_id) params.set("university_id", filters.university_id);
      if (filters.department_id) params.set("department_id", filters.department_id);
      if (filters.semester) params.set("semester", filters.semester);
      if (filters.category) params.set("category", filters.category);
      if (filters.technology) params.set("technology", filters.technology);
      if (filters.status) params.set("status", filters.status);
      if (filters.sort) params.set("sort", filters.sort);
      params.set("page", String(page));
      params.set("page_size", "8");

      const res = await apiFetch<PaginatedProjects>(`/projects?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("semester", String(peerSemester));
    params.set("page_size", "3");
    if (user?.university_id) {
      params.set("exclude_university_id", String(user.university_id));
    }
    apiFetch<PaginatedProjects>(`/projects?${params.toString()}`)
      .then((res) => setPeerProjects(res.items))
      .catch(() => setPeerProjects([]));
  }, [peerSemester, user?.university_id]);

  const updateFilter = (key: keyof FilterState, value: string) => {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "university_id" ? { department_id: "" } : {}),
    }));
  };

  const resetAll = () => {
    setPage(1);
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <main className="flex-1">
      {/* PAGE HEADER */}
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <span className="inline-block w-10 h-px bg-primary" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase text-primary">
                  PROJECT DISCOVERY.
                </span>
              </div>
              <h1 className="font-title text-display-hero-mobile md:text-display-hero uppercase text-on-surface leading-none tracking-tight">
                EXPLORE PROJECTS<span className="text-primary">.</span>
              </h1>
              <p className="font-headline text-display-serif-md-mobile md:text-display-serif-md italic text-on-surface">
                &ldquo;Browse academic builds, prototypes, and research across Pakistan&apos;s campuses.&rdquo;
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3">
              <label htmlFor="explore-search" className="font-label text-label-md text-on-surface">
                Search Archive
              </label>
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none" />
                <input
                  id="explore-search"
                  type="search"
                  value={filters.q}
                  onChange={(e) => updateFilter("q", e.target.value)}
                  placeholder="Search title, description, or keywords..."
                  className="w-full rounded border border-divider-line bg-pure-white pl-10 pr-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                />
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">
                <span className="tabular-nums font-semibold text-on-surface">
                  {data ? `${data.total} project${data.total === 1 ? "" : "s"}` : "Loading..."}
                </span>{" "}
                matched
              </p>
            </div>
          </div>

          {/* Stats strip + Quick Filter Chips (Statuses only) */}
          <div className="mt-8 pt-6 border-t border-divider-line flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm uppercase text-on-surface-variant mr-2">
                Quick Filter:
              </span>
              <button
                type="button"
                onClick={() => updateFilter("status", "")}
                className={`rounded-full px-3.5 py-1 font-label text-label-md border transition-colors ${
                  filters.status === ""
                    ? "bg-primary text-on-primary border-primary"
                    : "border-divider-line bg-pure-white text-on-surface hover:border-on-surface"
                }`}
              >
                All
              </button>
              {PROJECT_STATUSES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() =>
                    updateFilter("status", filters.status === s.value ? "" : s.value)
                  }
                  className={`rounded-full px-3.5 py-1 font-label text-label-md border transition-colors ${
                    filters.status === s.value
                      ? "bg-primary text-on-primary border-primary"
                      : "border-divider-line bg-pure-white text-on-surface hover:border-on-surface"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {stats && (
              <div className="flex items-center gap-6 text-body-sm text-on-surface-variant shrink-0">
                <span>
                  <strong className="text-on-surface tabular-nums">{stats.total_projects}</strong> Total
                </span>
                <span>
                  <strong className="text-primary tabular-nums">{stats.completed_projects}</strong> Completed
                </span>
                <span>
                  <strong className="text-on-surface tabular-nums">{stats.total_universities}</strong> Universities
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FILTER PANEL */}
      <FilterPanel
        filters={filters}
        universities={universities}
        departments={departments}
        technologies={technologies}
        onChange={updateFilter}
        onReset={resetAll}
      />

      {/* PROJECT LISTINGS */}
      <section className="w-full py-10 md:py-12 border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          {error ? (
            <EmptyState
              title="Could not load projects"
              description={error}
              actionLabel="Retry"
              onAction={fetchProjects}
            />
          ) : loading ? (
            <div>
              <ProjectRowSkeleton />
              <ProjectRowSkeleton />
              <ProjectRowSkeleton />
            </div>
          ) : !data || data.items.length === 0 ? (
            <EmptyState
              title="No matching projects found."
              description="Try clearing one or more filters to explore the full archive."
              actionLabel="Clear Filters"
              onAction={resetAll}
            />
          ) : (
            <>
              <div className="divide-y divide-divider-line border-t border-b border-divider-line">
                {data.items.map((proj, idx) => (
                  <ProjectCard
                    key={proj.id}
                    project={proj}
                    index={(data.page - 1) * data.page_size + idx}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="pt-8 flex flex-wrap items-center justify-between gap-4">
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Page {data.page} of {data.total_pages} · {data.total} total projects
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-full border border-on-surface px-5 py-2 font-label text-label-md text-on-surface hover:bg-surface-container disabled:opacity-40"
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.total_pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-full border border-on-surface px-5 py-2 font-label text-label-md text-on-surface hover:bg-surface-container disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* SAME SEMESTER, OTHER UNIVERSITIES */}
      <section className="w-full py-12 bg-surface-container/40">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-divider-line">
            <div>
              <span className="font-label text-label-sm uppercase text-primary">
                PEER COHORT COMPARISON
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface mt-1">
                Same semester, other universities
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Semester
                </span>
                <select
                  value={peerSemester}
                  onChange={(e) => setPeerSemester(Number(e.target.value))}
                  className="rounded border border-divider-line bg-pure-white px-3 py-1.5 font-body text-body-sm text-on-surface"
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </label>
              <Link
                href="/universities"
                className="font-label text-label-md text-primary underline underline-offset-4"
              >
                Explore Universities →
              </Link>
            </div>
          </div>

          {peerProjects.length === 0 ? (
            <p className="py-8 font-body text-body-md text-on-surface-variant">
              No projects found for Semester {peerSemester} at other universities yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-divider-line pt-6">
              {peerProjects.map((p, idx) => (
                <article
                  key={p.id}
                  className={`py-4 ${idx === 0 ? "md:pr-6" : idx === 1 ? "md:px-6" : "md:pl-6"} flex flex-col justify-between gap-3`}
                >
                  <div>
                    <span className="font-label text-label-sm uppercase text-primary">
                      {p.university.name} · {p.department.name}
                    </span>
                    <h3 className="font-headline text-headline-md text-on-surface mt-1">
                      <Link href={`/projects/${p.id}`} className="hover:text-primary">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1">
                      {p.short_description}
                    </p>
                  </div>
                  <Link
                    href={`/projects/${p.id}`}
                    className="font-label text-label-md text-primary underline underline-offset-4"
                  >
                    Inspect Project →
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-12">
          <ProjectRowSkeleton />
          <ProjectRowSkeleton />
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
