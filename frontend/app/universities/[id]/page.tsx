"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  apiFetch,
  PaginatedProjects,
  Technology,
  UniversityDetail,
} from "@/lib/api";
import { PROJECT_CATEGORIES, PROJECT_STATUSES, SEMESTERS } from "@/lib/constants";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectRowSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";

export default function UniversityProfilePage() {
  const params = useParams();
  const uniId = String(params?.id || "");

  const [university, setUniversity] = useState<UniversityDetail | null>(null);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [projects, setProjects] = useState<PaginatedProjects | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [semester, setSemester] = useState("");
  const [category, setCategory] = useState("");
  const [technology, setTechnology] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!uniId) return;
    Promise.all([
      apiFetch<UniversityDetail>(`/universities/${uniId}`),
      apiFetch<Technology[]>("/meta/technologies"),
    ])
      .then(([u, techs]) => {
        setUniversity(u);
        setTechnologies(techs);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "University not found"));
  }, [uniId]);

  const loadProjects = useCallback(async () => {
    if (!uniId) return;
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      sp.set("university_id", uniId);
      if (q.trim()) sp.set("q", q.trim());
      if (departmentId) sp.set("department_id", departmentId);
      if (semester) sp.set("semester", semester);
      if (category) sp.set("category", category);
      if (technology) sp.set("technology", technology);
      if (status) sp.set("status", status);
      sp.set("page_size", "24");

      const res = await apiFetch<PaginatedProjects>(`/projects?${sp.toString()}`);
      setProjects(res);
    } catch {
      setProjects(null);
    } finally {
      setLoading(false);
    }
  }, [uniId, q, departmentId, semester, category, technology, status]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  if (error) {
    return (
      <main className="flex-1 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-16">
        <EmptyState
          title="University not found"
          description={error}
          actionLabel="Back to Universities"
          actionHref="/universities"
        />
      </main>
    );
  }

  return (
    <main className="flex-1">
      {/* HEADER */}
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-14">
          <Link
            href="/universities"
            className="font-label text-label-md text-on-surface-variant hover:text-primary"
          >
            ← All Universities
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start mt-6">
            <div className="lg:col-span-8 flex flex-col gap-4">
              <span className="font-label text-label-sm uppercase text-primary">
                {university
                  ? `${university.city}${university.province ? `, ${university.province}` : ""}, ${university.country || "Pakistan"}`
                  : "Loading..."}
                {university?.university_type ? ` · ${university.university_type}` : ""}
                {university?.established_year ? ` · Est. ${university.established_year}` : ""}
              </span>
              <h1 className="font-headline text-display-serif-lg-mobile md:text-display-serif-lg text-on-surface">
                {university ? university.name : "Loading University..."}
              </h1>
              {university?.short_description && (
                <p className="font-body text-body-lg text-on-surface-variant max-w-3xl">
                  {university.short_description}
                </p>
              )}
              {university && university.departments.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDepartmentId("")}
                    className={`border px-3 py-1 font-label text-label-md transition-colors ${
                      departmentId === ""
                        ? "border-primary bg-primary text-on-primary"
                        : "border-divider-line bg-surface text-on-surface hover:border-on-surface"
                    }`}
                  >
                    All Departments
                  </button>
                  {university.departments.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() =>
                        setDepartmentId(departmentId === String(d.id) ? "" : String(d.id))
                      }
                      className={`border px-3 py-1 font-label text-label-md transition-colors ${
                        departmentId === String(d.id)
                          ? "border-primary bg-primary text-on-primary"
                          : "border-divider-line bg-surface text-on-surface hover:border-on-surface"
                      }`}
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 lg:border-l lg:border-divider-line lg:pl-8 grid grid-cols-2 gap-6">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  Total Projects
                </span>
                <span className="font-headline text-display-serif-md text-on-surface tabular-nums">
                  {university ? university.project_count : "—"}
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  Students
                </span>
                <span className="font-headline text-display-serif-md text-primary tabular-nums">
                  {university ? university.student_count : "—"}
                </span>
              </div>
              <div className="col-span-2 pt-4 border-t border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-1">
                  Departments Listed
                </span>
                <p className="font-body text-body-sm text-on-surface">
                  {university?.departments.map((d) => d.name).join(" · ") || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UNIVERSITY OVERVIEW, CAMPUSES & ACADEMIC STRUCTURE */}
      {university && (
        <section className="w-full border-b border-divider-line bg-pure-white">
          <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-8 space-y-8">
            {/* Overview & Contact */}
            {(university.full_description ||
              university.website ||
              university.contact_email ||
              university.contact_number ||
              university.main_address) && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
                {university.full_description && (
                  <div className="lg:col-span-7 space-y-2">
                    <h2 className="font-label text-label-sm uppercase text-primary">
                      About {university.name}
                    </h2>
                    <p className="font-body text-body-md text-on-surface whitespace-pre-line">
                      {university.full_description}
                    </p>
                  </div>
                )}
                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border border-divider-line bg-surface p-5">
                  {university.main_address && (
                    <div className="sm:col-span-2">
                      <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                        Main Campus Address
                      </span>
                      <span className="font-body text-body-sm text-on-surface">
                        {university.main_address}
                      </span>
                    </div>
                  )}
                  {university.website && (
                    <div>
                      <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                        Website
                      </span>
                      <a
                        href={university.website.startsWith("http") ? university.website : `https://${university.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-body text-body-sm text-primary hover:underline break-all"
                      >
                        {university.website}
                      </a>
                    </div>
                  )}
                  {university.contact_email && (
                    <div>
                      <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                        Official Email
                      </span>
                      <span className="font-body text-body-sm text-on-surface break-all">
                        {university.contact_email}
                      </span>
                    </div>
                  )}
                  {university.contact_number && (
                    <div>
                      <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                        Contact Number
                      </span>
                      <span className="font-body text-body-sm text-on-surface">
                        {university.contact_number}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Campuses */}
            {university.campuses && university.campuses.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-label text-label-sm uppercase text-primary">
                  Campuses ({university.campuses.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {university.campuses.map((c) => (
                    <div key={c.id} className="border border-divider-line bg-surface p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-title text-label-lg text-on-surface">{c.name}</h3>
                        {c.is_primary && (
                          <span className="bg-primary text-on-primary px-2 py-0.5 font-label text-[10px] uppercase">
                            Primary
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {c.city}{c.province ? `, ${c.province}` : ""}
                      </p>
                      {c.address && (
                        <p className="font-body text-body-sm text-on-surface">{c.address}</p>
                      )}
                      {c.short_description && (
                        <p className="font-body text-body-sm text-on-surface-variant">{c.short_description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Academic Structure */}
            {((university.faculties && university.faculties.length > 0) ||
              university.departments.length > 0 ||
              (university.degree_programs && university.degree_programs.length > 0)) && (
              <div className="space-y-3">
                <h2 className="font-label text-label-sm uppercase text-primary">
                  Academic Structure
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {university.faculties && university.faculties.length > 0 && (
                    <div className="border border-divider-line bg-surface p-4 space-y-2">
                      <h3 className="font-label text-label-sm uppercase text-on-surface-variant">
                        Faculties ({university.faculties.length})
                      </h3>
                      <ul className="space-y-1 font-body text-body-sm text-on-surface">
                        {university.faculties.map((f) => (
                          <li key={f.id}>• {f.name}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="border border-divider-line bg-surface p-4 space-y-2">
                    <h3 className="font-label text-label-sm uppercase text-on-surface-variant">
                      Departments ({university.departments.length})
                    </h3>
                    <ul className="space-y-1 font-body text-body-sm text-on-surface">
                      {university.departments.map((d) => (
                        <li key={d.id}>
                          • {d.name}
                          {d.discipline ? <span className="text-on-surface-variant"> ({d.discipline})</span> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {university.degree_programs && university.degree_programs.length > 0 && (
                    <div className="border border-divider-line bg-surface p-4 space-y-2">
                      <h3 className="font-label text-label-sm uppercase text-on-surface-variant">
                        Degree Programs ({university.degree_programs.length})
                      </h3>
                      <ul className="space-y-1 font-body text-body-sm text-on-surface">
                        {university.degree_programs.map((p) => (
                          <li key={p.id}>
                            • {p.name} <span className="text-on-surface-variant">({p.level})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* DEDICATED UNIVERSITY FILTER PANEL */}
      <section className="w-full border-b border-divider-line bg-surface-container">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md items-end">
            <label className="flex flex-col gap-1 col-span-2 sm:col-span-1">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Keyword
              </span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Filter projects..."
                className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Semester
              </span>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface"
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
                Status
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface"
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
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface"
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
                value={technology}
                onChange={(e) => setTechnology(e.target.value)}
                className="rounded border border-divider-line bg-pure-white px-2.5 py-2 font-body text-body-sm text-on-surface"
              >
                <option value="">All</option>
                {technologies.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="pb-1.5">
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setDepartmentId("");
                  setSemester("");
                  setCategory("");
                  setTechnology("");
                  setStatus("");
                }}
                className="font-label text-label-md text-primary underline underline-offset-4"
              >
                Reset filters
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* PROJECTS LIST */}
      <section className="w-full py-10 md:py-12">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          {loading ? (
            <>
              <ProjectRowSkeleton />
              <ProjectRowSkeleton />
            </>
          ) : !projects || projects.items.length === 0 ? (
            <EmptyState
              title="No projects match these campus filters"
              description="Try clearing a department, semester, or status filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setQ("");
                setDepartmentId("");
                setSemester("");
                setCategory("");
                setTechnology("");
                setStatus("");
              }}
            />
          ) : (
            <div className="divide-y divide-divider-line border-t border-b border-divider-line">
              {projects.items.map((p, idx) => (
                <ProjectCard key={p.id} project={p} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
