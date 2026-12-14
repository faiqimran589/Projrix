"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch, PaginatedProjects, PlatformStats, ProjectListItem, University } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { formatStatusLabel } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [featuredProjects, setFeaturedProjects] = useState<ProjectListItem[]>([]);
  const [spotlightProject, setSpotlightProject] = useState<ProjectListItem | null>(null);
  const [topStudents, setTopStudents] = useState<Array<{ id: number; full_name: string; university?: { name: string } | null; profile_view_count?: number }>>([]);
  const [universities, setUniversities] = useState<University[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [projRes, featRes, spotRes, stuRes, uniRes, statRes] = await Promise.all([
          apiFetch<PaginatedProjects>("/projects?page=1&page_size=12&sort=latest"),
          apiFetch<PaginatedProjects>("/projects?featured=true&page=1&page_size=5&sort=latest"),
          apiFetch<PaginatedProjects>("/projects?page=1&page_size=1&sort=most_viewed"),
          apiFetch<Array<{ id: number; full_name: string; university?: { name: string } | null; profile_view_count?: number }>>("/students?sort=most_viewed&limit=3"),
          apiFetch<University[]>("/meta/universities"),
          apiFetch<PlatformStats>("/stats"),
        ]);
        if (!active) return;
        setProjects(projRes.items);
        setFeaturedProjects(featRes.items);
        setSpotlightProject(spotRes.items[0] || null);
        setTopStudents(stuRes);
        setUniversities(uniRes);
        setStats(statRes);
      } catch {
        // Handled gracefully with empty states
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const featuredList = featuredProjects.slice(0, 5);
  const featured = featuredList[featuredIdx] || null;

  useEffect(() => {
    if (featuredList.length <= 1) return;
    const timer = setInterval(() => {
      setFeaturedIdx((prev) => (prev + 1) % featuredList.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [featuredList.length]);

  const latestThree = projects.slice(0, 3);
  const curatedLead = projects[3] || projects[0];
  const curatedRight = projects.slice(4, 6);
  const spotlight = spotlightProject || projects.slice().sort((a, b) => b.view_count - a.view_count)[0] || projects[0];
  const topCampuses = universities.slice(0, 3);
  const peerCohort = projects.filter((p) => p.semester >= 6).slice(0, 3);
  const openLab = projects.filter((p) => p.status !== "completed").slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/discover?q=${encodeURIComponent(q)}` : "/discover");
  };

  return (
    <main className="flex-1 relative">
      {/* Sweeping Maroon-to-Ivory Curved Architectural Wave Behind Center-Right Hero */}
      <div
        className="hidden lg:block absolute top-0 left-[40%] w-[24%] h-[490px] pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 400 490" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="swooshGrad" x1="0%" y1="0%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#741F35" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#9D3E53" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#F5F1E9" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="archDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#400014" />
              <stop offset="100%" stopColor="#741F35" />
            </linearGradient>
          </defs>
          <path d="M 260 0 L 400 0 L 400 490 L 140 490 C 60 320 110 120 260 0 Z" fill="url(#swooshGrad)" />
          <path d="M 20 285 A 120 120 0 0 1 140 165 L 140 285 Z" fill="url(#archDark)" />
        </svg>
      </div>

      {/* HERO SECTION */}
      <section className="relative z-10 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin pt-8 pb-12 border-b border-divider-line">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Giant STUDENT PROJECTS. + Italic Statement + Search + CTA */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <h1 className="font-title text-display-hero-mobile md:text-display-hero uppercase text-on-surface leading-none tracking-tight">
              STUDENT
              <br />
              PROJECTS<span className="text-primary">.</span>
            </h1>

            <p className="font-headline text-display-serif-md-mobile md:text-display-serif-md italic text-on-surface">
              Discover what students are building.
            </p>

            <p className="font-body text-body-md text-on-surface-variant max-w-md text-pretty">
              Explore ideas, academic projects and innovations emerging from universities across Pakistan.
            </p>

            <form onSubmit={handleHeroSearch} className="pt-2 flex items-center gap-2 max-w-md">
              <div className="relative flex-1 flex items-center">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects, universities, or tech..."
                  aria-label="Search student projects"
                  className="w-full rounded border border-divider-line bg-pure-white pl-10 pr-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full border border-on-surface px-5 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container transition-colors shrink-0"
              >
                Search
              </button>
            </form>

            <div className="pt-3 flex items-center gap-4">
              <Link
                href="/discover"
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors shrink-0"
              >
                Explore Projects →
              </Link>
              <Link
                href={user ? "/projects/new" : "/login"}
                className="inline-flex items-center justify-center rounded-full border border-on-surface px-5 py-3 text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors shrink-0"
              >
                Publish Yours
              </Link>
              <span className="hidden sm:block h-px bg-on-surface-variant flex-1" aria-hidden="true" />
            </div>
          </div>

          {/* Right: Featured Project Panel + 01 /05 Counter */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start relative">
            <div
              className="pointer-events-none absolute -inset-10 sm:-inset-12 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,241,233,0.15)_0%,rgba(233,190,203,0.45)_45%,rgba(157,62,83,0.18)_75%,transparent_100%)] blur-3xl -z-10"
              aria-hidden="true"
            />
            <div className="sm:col-span-9 sm:border-l sm:border-on-surface-variant/60 sm:pl-6 flex flex-col gap-4 py-3 px-4 rounded-xl bg-surface/80 shadow-[0_20px_60px_-12px_rgba(157,62,83,0.38)] min-h-[240px]">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm uppercase text-on-surface">
                  FEATURED PROJECT
                </span>
                <span className="w-24 h-px bg-on-surface-variant" aria-hidden="true" />
              </div>

              {loading ? (
                <div className="animate-pulse flex flex-col gap-3">
                  <div className="h-8 w-56 bg-surface-container" />
                  <div className="h-4 w-40 bg-surface-container" />
                  <div className="h-12 w-full bg-surface-container" />
                </div>
              ) : featured ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={featured.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-3"
                  >
                    <h2 className="font-headline text-headline-lg text-on-surface leading-tight">
                      {featured.title}
                    </h2>
                    <p className="font-body text-body-sm text-on-surface">
                      {featured.university.name} · {featured.department.name} · Semester {featured.semester}
                    </p>
                    <p className="font-body text-body-md text-on-surface text-pretty max-w-sm">
                      {featured.short_description}
                    </p>
                    <div className="pt-1">
                      <Link
                        href={`/projects/${featured.id}`}
                        className="font-label text-label-lg text-on-surface underline underline-offset-4 hover:text-primary"
                      >
                        Read More →
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <p className="font-body text-body-md text-on-surface-variant">
                  No featured projects yet.
                </p>
              )}
            </div>

            {/* 01 /05 + Circular Up/Down Controls */}
            <div className="sm:col-span-3 sm:border-l sm:border-on-surface-variant/60 sm:pl-5 flex sm:flex-col items-center justify-between gap-8 py-2">
              <div className="text-center">
                <span className="font-headline text-display-serif-lg text-primary leading-none block tabular-nums">
                  {String(featuredIdx + 1).padStart(2, "0")}
                </span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  /{String(Math.max(1, featuredList.length)).padStart(2, "0")}
                </span>
              </div>

              <div className="flex sm:flex-col gap-2.5">
                <button
                  type="button"
                  aria-label="Previous featured project"
                  onClick={() =>
                    featuredList.length > 0 &&
                    setFeaturedIdx((i) => (i - 1 + featuredList.length) % featuredList.length)
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-surface bg-surface/80 text-on-surface hover:bg-surface-container transition-colors"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next featured project"
                  onClick={() =>
                    featuredList.length > 0 &&
                    setFeaturedIdx((i) => (i + 1) % featuredList.length)
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-surface bg-surface/80 text-on-surface hover:bg-surface-container transition-colors"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE STATS STRIP */}
      <section className="relative z-10 border-b border-divider-line bg-surface-container/50">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-divider-line">
          <div className="py-5 md:pr-6">
            <span className="font-label text-label-sm uppercase text-on-surface-variant block">
              Published Projects
            </span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {stats ? stats.total_projects : "—"}
            </span>
          </div>
          <div className="py-5 md:px-6">
            <span className="font-label text-label-sm uppercase text-on-surface-variant block">
              Pakistani Universities
            </span>
            <span className="font-headline text-headline-lg text-primary tabular-nums">
              {stats ? stats.total_universities : "—"}
            </span>
          </div>
          <div className="py-5 md:px-6">
            <span className="font-label text-label-sm uppercase text-on-surface-variant block">
              Academic Departments
            </span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {stats ? stats.total_departments : "—"}
            </span>
          </div>
          <div className="py-5 md:pl-6">
            <span className="font-label text-label-sm uppercase text-on-surface-variant block">
              Completed Builds
            </span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {stats ? stats.completed_projects : "—"}
            </span>
          </div>
        </div>
      </section>

      {/* THE LATEST SECTION (4 Columns) */}
      <section className="relative z-10 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin border-b border-divider-line">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-divider-line">
          <div className="py-8 lg:pr-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <span className="w-10 h-0.5 bg-primary" aria-hidden="true" />
              <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                THE <span className="text-primary">LATEST</span>
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Recently submitted projects by talented students across Pakistan.
              </p>
            </div>
            <Link
              href="/discover"
              className="font-label text-label-md text-on-surface underline underline-offset-4 hover:text-primary"
            >
              View All Projects →
            </Link>
          </div>

          {latestThree.map((p, idx) => (
            <article
              key={p.id}
              className={`py-8 ${idx === 2 ? "lg:pl-7" : "md:px-7"} flex flex-col justify-between gap-4`}
            >
              <div className="flex flex-col gap-2">
                <h3 className="font-headline text-headline-md text-on-surface leading-snug">
                  <Link href={`/projects/${p.id}`} className="hover:text-primary">
                    {p.title}
                  </Link>
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {p.university.name} · {p.department.name} · Sem {p.semester}
                </p>
                <p className="font-body text-body-sm text-on-surface pt-1">
                  {p.short_description}
                </p>
              </div>
              <StatusBadge status={p.status} />
            </article>
          ))}
        </div>
      </section>

      {/* CURATED INDEX: ASYMMETRIC EDITORIAL LISTING */}
      {curatedLead && (
        <section className="relative z-10 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-12 border-b border-divider-line bg-surface">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8">
            <div>
              <span className="font-label text-label-sm uppercase text-primary">CURATED INDEX</span>
              <h2 className="font-headline text-display-serif-md-mobile md:text-display-serif-md text-on-surface mt-1">
                Project Discovery
              </h2>
            </div>
            <Link
              href="/discover"
              className="font-label text-label-lg text-on-surface underline underline-offset-4 hover:text-primary transition-colors"
            >
              View Full Archive →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <article className="lg:col-span-5 border-t-2 border-on-surface pt-6 flex flex-col justify-between gap-6 lg:border-r lg:border-divider-line lg:pr-8">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-label text-label-sm uppercase text-primary">
                    {curatedLead.university.name} · {curatedLead.university.city}
                  </span>
                  <span className="font-label text-label-sm uppercase border border-divider-line px-2.5 py-0.5 text-primary">
                    {formatStatusLabel(curatedLead.status)}
                  </span>
                </div>
                <h3 className="font-headline text-headline-lg text-on-surface text-balance">
                  <Link href={`/projects/${curatedLead.id}`} className="hover:text-primary transition-colors">
                    {curatedLead.title}
                  </Link>
                </h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {curatedLead.short_description}
                </p>
              </div>
              <div className="pt-4 border-t border-divider-line flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {curatedLead.department.name} · Semester {curatedLead.semester}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {curatedLead.technologies.slice(0, 3).map((t) => t.name).join(" · ")}
                  </span>
                </div>
                <Link
                  href={`/projects/${curatedLead.id}`}
                  className="font-label text-label-lg text-primary underline underline-offset-4 hover:text-primary-hover"
                >
                  View Project →
                </Link>
              </div>
            </article>

            <div className="lg:col-span-7 flex flex-col gap-8">
              {curatedRight.map((p) => (
                <article key={p.id} className="border-t border-on-surface pt-6 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <span className="font-label text-label-sm uppercase text-primary">
                      {p.university.name} · {p.university.city}
                    </span>
                    <span className="font-label text-label-sm uppercase border border-divider-line px-2.5 py-0.5 text-on-surface">
                      {formatStatusLabel(p.status)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline">
                    <h3 className="md:col-span-7 font-headline text-headline-md text-on-surface">
                      <Link href={`/projects/${p.id}`} className="hover:text-primary transition-colors">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="md:col-span-5 font-body text-body-sm text-on-surface-variant">
                      {p.department.name} · Semester {p.semester} ·{" "}
                      {p.technologies.slice(0, 2).map((t) => t.name).join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      {p.category}
                    </span>
                    <Link
                      href={`/projects/${p.id}`}
                      className="font-label text-label-md text-primary underline underline-offset-4"
                    >
                      View Project →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* DISCOVERY & EXPLORATION SECTION (Dark Spotlight + 3 Warm Ivory Columns) */}
      <section className="relative z-10 border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Dark Charcoal Spotlight Block */}
          <div className="lg:col-span-5 bg-dark-surface text-pure-white p-8 md:p-10 flex flex-col justify-between gap-8 relative overflow-hidden">
            <svg
              viewBox="0 0 260 260"
              className="absolute -right-12 -top-12 w-56 h-56 pointer-events-none opacity-30"
              aria-hidden="true"
            >
              <circle cx="130" cy="130" r="105" fill="none" stroke="#741F35" strokeWidth="1.5" />
              <circle cx="130" cy="130" r="72" fill="none" stroke="#BDB5AA" strokeWidth="0.75" />
            </svg>

            <div className="relative z-10 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-on-surface-variant/50">
                <span className="font-label text-label-sm uppercase text-primary-tint">
                  THE SPOTLIGHT
                </span>
                <span className="font-label text-label-sm uppercase text-divider-line">
                  MOST VIEWED
                </span>
              </div>

              {spotlight && (
                <div className="flex flex-col gap-3 pt-1">
                  <span className="font-label text-label-sm uppercase text-divider-line">
                    {spotlight.university.name} · {spotlight.department.name} · SEMESTER{" "}
                    {spotlight.semester}
                  </span>
                  <h2 className="font-headline text-display-serif-md-mobile md:text-headline-lg text-pure-white leading-tight text-balance">
                    {spotlight.title}
                  </h2>
                  <p className="font-body text-body-md text-divider-line text-pretty max-w-md">
                    {spotlight.short_description}
                  </p>
                </div>
              )}
            </div>

            <div className="relative z-10 pt-6 border-t border-on-surface-variant/50 flex flex-wrap items-center justify-between gap-4">
              <p className="font-headline italic text-headline-md text-pure-white">
                &ldquo;Innovation Starts Here.&rdquo;
              </p>
              <div className="flex items-center gap-4">
                <Link
                  href="/discover?sort=most_viewed"
                  className="font-label text-label-md text-pure-white underline underline-offset-4 hover:text-primary-tint transition-colors"
                >
                  All Spotlight →
                </Link>
                {spotlight && (
                  <Link
                    href={`/projects/${spotlight.id}`}
                    className="rounded-full bg-primary px-5 py-2 text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shrink-0"
                  >
                    Read Dossier →
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* 3 Warm Ivory Columns */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-divider-line">
            {/* ACROSS CAMPUSES */}
            <div className="p-7 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-sm uppercase text-primary">
                  ACROSS CAMPUSES
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  Browse by University
                </h3>
                <div className="flex flex-col divide-y divide-divider-line">
                  {topCampuses.map((u) => (
                    <Link
                      key={u.id}
                      href={`/universities/${u.id}`}
                      className="py-2.5 flex items-center justify-between group"
                    >
                      <div>
                        <p className="font-title text-label-lg text-on-surface group-hover:text-primary">
                          {u.name}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">{u.city}</p>
                      </div>
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {u.project_count}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                href="/universities"
                className="font-label text-label-md text-on-surface underline underline-offset-4 hover:text-primary"
              >
                Browse Universities →
              </Link>
            </div>

            {/* MOST VIEWED STUDENT PROFILES */}
            <div className="p-7 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-sm uppercase text-primary">
                  MOST VIEWED PROFILES
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  Top Student Builders
                </h3>
                <div className="flex flex-col divide-y divide-divider-line">
                  {topStudents.length > 0 ? (
                    topStudents.map((st, idx) => (
                      <Link
                        key={st.id}
                        href={`/students/${st.id}`}
                        className="py-2.5 flex flex-col gap-0.5 group"
                      >
                        <span className="font-label text-label-sm uppercase text-on-surface-variant">
                          #{idx + 1} · {st.university?.name || "University"} · {st.profile_view_count ?? 0} views
                        </span>
                        <p className="font-title text-label-lg text-on-surface group-hover:text-primary">
                          {st.full_name}
                        </p>
                      </Link>
                    ))
                  ) : (
                    peerCohort.map((p) => (
                      <Link
                        key={p.id}
                        href={`/projects/${p.id}`}
                        className="py-2.5 flex flex-col gap-0.5 group"
                      >
                        <span className="font-label text-label-sm uppercase text-on-surface-variant">
                          {p.university.name} · Sem {p.semester}
                        </span>
                        <p className="font-title text-label-lg text-on-surface group-hover:text-primary">
                          {p.title}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
              <Link
                href="/students"
                className="font-label text-label-md text-on-surface underline underline-offset-4 hover:text-primary"
              >
                Explore Students →
              </Link>
            </div>

            {/* IDEAS IN PROGRESS */}
            <div className="p-7 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-sm uppercase text-primary">
                  IDEAS IN PROGRESS
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  Open Lab Notebooks
                </h3>
                <div className="flex flex-col divide-y divide-divider-line">
                  {openLab.map((p) => (
                    <Link
                      key={p.id}
                      href={`/projects/${p.id}`}
                      className="py-2.5 flex flex-col gap-0.5 group"
                    >
                      <span className="font-label text-label-sm uppercase text-primary">
                        {formatStatusLabel(p.status)} · {p.university.name}
                      </span>
                      <p className="font-title text-label-lg text-on-surface group-hover:text-primary">
                        {p.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                href="/discover?status=in_progress"
                className="font-label text-label-md text-on-surface underline underline-offset-4 hover:text-primary"
              >
                See What&apos;s Next →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS / COMMUNITY RECORD */}
      <section className="relative z-10 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-14 bg-surface">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="font-label text-label-sm uppercase text-primary">HOW IT WORKS</span>
            <h2 className="font-headline text-display-serif-md-mobile md:text-display-serif-lg text-on-surface text-balance leading-tight">
              A permanent editorial record for student craft across Pakistan.
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              Every semester, thousands of final-year theses, hardware prototypes, and software experiments disappear into university binders. PROJRIX. documents them—connecting builders across campuses, semesters, and disciplines.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-divider-line">
              <div>
                <span className="font-label text-label-sm uppercase text-primary">01 / Publish</span>
                <p className="font-body text-body-sm text-on-surface mt-1">
                  Document your problem statement, stack, screenshots, and team roles.
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm uppercase text-primary">02 / Discover</span>
                <p className="font-body text-body-sm text-on-surface mt-1">
                  Filter by university, department, semester, and technology with no account required.
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm uppercase text-primary">03 / Collaborate</span>
                <p className="font-body text-body-sm text-on-surface mt-1">
                  Credit teammates, document challenges, and share your work across campuses.
                </p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-4">
            <Link
              href={user ? "/projects/new" : "/login"}
              className="rounded-full bg-primary px-7 py-3.5 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors"
            >
              Submit Your Project →
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-on-surface px-7 py-3.5 text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
            >
              About Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
