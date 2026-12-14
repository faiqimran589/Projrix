"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, ChevronRight } from "lucide-react";
import { apiFetch, DepartmentMini, PlatformStats, University, UniversityDetail } from "@/lib/api";
import { CardGridSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";

export default function UniversitiesPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [selectedUniId, setSelectedUniId] = useState<number | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<UniversityDetail | null>(null);
  const [selectedCampusId, setSelectedCampusId] = useState<number | null>(null);
  const [departments, setDepartments] = useState<DepartmentMini[]>([]);

  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [unis, st] = await Promise.all([
          apiFetch<University[]>("/meta/universities"),
          apiFetch<PlatformStats>("/stats"),
        ]);
        setUniversities(unis);
        setStats(st);
        if (unis.length > 0) {
          setSelectedUniId(unis[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load universities");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (!selectedUniId) return;
    apiFetch<UniversityDetail>(`/universities/${selectedUniId}`)
      .then((detail) => {
        setSelectedDetail(detail);
        setDepartments(detail.departments || []);
        setSelectedCampusId(detail.campuses?.[0]?.id ?? null);
      })
      .catch(() => {});
  }, [selectedUniId]);

  const cities = useMemo(() => {
    const set = new Set(universities.map((u) => u.city));
    return Array.from(set).sort();
  }, [universities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return universities.filter((u) => {
      if (city && u.city !== city) return false;
      if (q && !(u.name.toLowerCase().includes(q) || u.city.toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });
  }, [universities, search, city]);

  const featured = universities.slice(0, 3);

  return (
    <main className="flex-1 relative">
      {/* Subtle Editorial Maroon-to-Ivory Wave Behind Top Right */}
      <div
        className="hidden lg:block absolute top-0 right-0 w-[34%] h-[420px] pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 420 420" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="uniWaveGrad" x1="100%" y1="0%" x2="10%" y2="90%">
              <stop offset="0%" stopColor="#741F35" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#9D3E53" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#F5F1E9" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M 140 0 L 420 0 L 420 420 L 40 420 C 0 270 50 110 140 0 Z" fill="url(#uniWaveGrad)" />
        </svg>
      </div>

      {/* EDITORIAL HERO + CONTROLS */}
      <section className="relative z-10 w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <span className="inline-block w-10 h-px bg-primary" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase text-primary">
                  UNIVERSITIES · CAMPUSES · DEPARTMENTS
                </span>
              </div>
              <h1 className="font-title text-display-hero-mobile md:text-display-hero uppercase text-on-surface leading-none tracking-tight">
                UNIVERSITIES<span className="text-primary">.</span>
              </h1>
              <p className="font-headline text-display-serif-md-mobile md:text-display-serif-md italic text-on-surface text-pretty max-w-2xl">
                &ldquo;Explore Pakistan&apos;s academic innovation by university, city, and engineering or computing department.&rdquo;
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Search Directory
                  </span>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="University or city..."
                    className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Filter by City
                  </span>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="">All Cities</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-3 border border-divider-line bg-surface-container/60 divide-x divide-divider-line">
                <div className="px-3 py-2.5">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                    Institutions
                  </span>
                  <span className="font-title text-title-md text-on-surface tabular-nums">
                    {stats ? stats.total_universities : universities.length}
                  </span>
                </div>
                <div className="px-3 py-2.5">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                    Departments
                  </span>
                  <span className="font-title text-title-md text-on-surface tabular-nums">
                    {stats ? stats.total_departments : "—"}
                  </span>
                </div>
                <div className="px-3 py-2.5">
                  <span className="font-label text-label-sm uppercase text-primary block">
                    Projects
                  </span>
                  <span className="font-title text-title-md text-primary tabular-nums">
                    {stats ? stats.total_projects : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED CAMPUSES BAND (DARK EDITORIAL CONTRAST) */}
      {featured.length > 0 && (
        <section className="relative z-10 w-full border-b border-divider-line bg-dark-surface text-on-dark-surface">
          <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <span className="font-label text-label-sm uppercase text-primary-tint">
                Featured Flagship Universities
              </span>
              <span className="font-body text-body-sm text-divider-line">
                Sorted alphabetically · Select a university below to inspect its departments
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-on-surface-variant">
              {featured.map((u, idx) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setSelectedUniId(u.id)}
                  className={`py-4 ${
                    idx === 0 ? "md:pr-8" : idx === 1 ? "md:px-8" : "md:pl-8"
                  } text-left group transition-colors block`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm uppercase text-divider-line">
                      {u.city}, Pakistan
                    </span>
                    <ArrowRight className="w-4 h-4 text-primary-tint group-hover:translate-x-1 transition-transform" />
                  </div>
                  <h2 className="font-headline text-headline-lg text-on-dark-surface group-hover:text-primary-tint mt-1">
                    {u.name}
                  </h2>
                  <p className="font-body text-body-sm text-divider-line mt-2 tabular-nums">
                    {u.department_count} Departments · {u.project_count} Projects · {u.student_count} Students
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HIERARCHICAL EXPLORER: 01 UNIVERSITY -> 02 DEPARTMENTS -> 03 PROJECTS */}
      <section className="relative z-10 w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-divider-line">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm uppercase text-primary">01 University</span>
              <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              <span className="font-label text-label-sm uppercase text-on-surface">02 Departments</span>
              <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              <span className="font-label text-label-sm uppercase text-on-surface">03 University Profile</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Select a university on the left to inspect its academic departments.
            </p>
          </div>

          {error ? (
            <EmptyState
              title="Failed to load universities"
              description={error}
              actionLabel="Reload"
              onAction={() => window.location.reload()}
            />
          ) : loading ? (
            <div className="py-8">
              <CardGridSkeleton count={3} />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No universities match your search"
              description="Try clearing the city filter or searching for another university name."
              actionLabel="Reset Search"
              onAction={() => {
                setSearch("");
                setCity("");
              }}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:divide-x divide-divider-line border-b border-divider-line">
              {/* Step 01: University Selector */}
              <div className="lg:col-span-4 py-6 lg:pr-6">
                <div className="flex items-center justify-between pb-4 border-b border-divider-line">
                  <h2 className="font-label text-label-sm uppercase text-on-surface-variant">
                    Step 01 — Select University
                  </h2>
                  <span className="font-label text-label-md text-primary tabular-nums">
                    {filtered.length} listed
                  </span>
                </div>
                <div className="divide-y divide-divider-line max-h-[520px] overflow-y-auto">
                  {filtered.map((u) => {
                    const active = selectedUniId === u.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setSelectedUniId(u.id)}
                        className={`w-full py-4 px-3 text-left flex items-center justify-between gap-3 transition-colors ${
                          active ? "bg-surface-container border-l-2 border-l-primary" : "hover:bg-surface-container/50"
                        }`}
                      >
                        <div>
                          <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                            {u.city}
                          </span>
                          <span className="font-headline text-headline-sm text-on-surface">
                            {u.name}
                          </span>
                        </div>
                        <span className="font-body text-body-sm text-primary tabular-nums shrink-0">
                          {u.project_count} →
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 02: Selected University & Departments */}
              <div className="lg:col-span-8 py-6 lg:pl-8 flex flex-col gap-8">
                {selectedDetail && (
                  <>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-divider-line">
                      <div>
                        <span className="font-label text-label-sm uppercase text-primary">
                          {selectedDetail.city}, Pakistan
                          {selectedDetail.email_domain ? ` · @${selectedDetail.email_domain}` : ""}
                        </span>
                        <h3 className="font-headline text-display-serif-md text-on-surface mt-1">
                          {selectedDetail.name}
                        </h3>
                        <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
                          {selectedDetail.project_count} Projects · {selectedDetail.student_count} Students ·{" "}
                          {selectedDetail.department_count} Departments
                        </p>
                      </div>
                      <Link
                        href={`/universities/${selectedDetail.id}`}
                        className="rounded-full bg-primary px-5 py-2.5 text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shrink-0"
                      >
                        Open University Page →
                      </Link>
                    </div>

                    {selectedDetail.campuses && selectedDetail.campuses.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between gap-4 mb-3">
                          <h4 className="font-label text-label-sm uppercase text-primary">
                            Step 02 — Campuses
                          </h4>
                          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                            {selectedDetail.campuses.length} Campuses
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedDetail.campuses.map((c) => {
                            const isSelected = selectedCampusId === c.id;
                            const deptCount = departments.filter(
                              (d) => d.campus_id === c.id || (c.is_primary && !d.campus_id)
                            ).length;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => setSelectedCampusId(c.id)}
                                className={`text-left border p-4 transition-colors flex flex-col justify-between gap-3 ${
                                  isSelected
                                    ? "border-on-surface bg-dark-surface text-pure-white"
                                    : "border-divider-line bg-pure-white text-on-surface hover:border-primary"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 text-[10px] font-label uppercase opacity-80">
                                  <span>{c.city}</span>
                                  <span>{c.is_primary ? "Main Campus" : "Campus"}</span>
                                </div>
                                <p className="font-headline text-headline-sm">{c.name}</p>
                                <div className="flex items-center justify-between text-xs opacity-80 border-t border-current/15 pt-2">
                                  <span>{deptCount} Departments</span>
                                  <span>{c.province || ""}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-primary" />
                          <h4 className="font-label text-label-sm uppercase text-primary">
                            Step 02 — Departments
                          </h4>
                        </div>
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {departments.length} departments
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                        {departments.map((d) => (
                          <Link
                            key={d.id}
                            href={`/discover?university_id=${selectedDetail.id}&department_id=${d.id}`}
                            className="border border-divider-line bg-pure-white p-5 flex items-center justify-between hover:border-primary hover:bg-surface-container/40 transition-colors"
                          >
                            <span className="font-title text-title-md text-on-surface">
                              {d.name}
                            </span>
                            <span className="font-label text-label-md text-primary">
                              Projects →
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* COMPLETE OVERVIEW (AT-A-GLANCE) */}
      <section className="relative z-10 w-full py-10 md:py-12 bg-surface-container/40">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-divider-line">
            <div>
              <span className="font-label text-label-sm uppercase text-primary">
                COMPLETE OVERVIEW
              </span>
              <h2 className="font-headline text-display-serif-md-mobile md:text-display-serif-md text-on-surface mt-1">
                All Universities (Alphabetical)
              </h2>
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              Click any university to view its dedicated profile &amp; projects
            </span>
          </div>
          <div className="divide-y divide-divider-line border-b border-divider-line">
            {filtered.map((u) => (
              <Link
                key={u.id}
                href={`/universities/${u.id}`}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-container/60 px-2 transition-colors"
              >
                <div>
                  <span className="font-headline text-headline-md text-on-surface">{u.name}</span>
                  <span className="font-body text-body-sm text-on-surface-variant ml-3">
                    {u.city}
                  </span>
                </div>
                <div className="flex items-center gap-6 font-body text-body-sm text-on-surface-variant tabular-nums">
                  <span>{u.department_count} Depts</span>
                  <span>{u.student_count} Students</span>
                  <span className="font-label text-label-md text-primary">
                    {u.project_count} Projects →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
