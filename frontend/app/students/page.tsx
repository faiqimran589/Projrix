"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch, DepartmentMini, PublicStudentSummary, University } from "@/lib/api";
import { SEMESTERS } from "@/lib/constants";
import { getInitials } from "@/lib/utils";
import { CardGridSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";
import { Eye } from "lucide-react";

export default function StudentsCommunityPage() {
  const [students, setStudents] = useState<PublicStudentSummary[]>([]);
  const [universities, setUniversities] = useState<University[]>([]);
  const [departments, setDepartments] = useState<DepartmentMini[]>([]);

  const [search, setSearch] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<University[]>("/meta/universities").then(setUniversities).catch(() => {});
  }, []);

  useEffect(() => {
    const q = universityId ? `?university_id=${universityId}` : "";
    apiFetch<DepartmentMini[]>(`/meta/departments${q}`)
      .then(setDepartments)
      .catch(() => setDepartments([]));
  }, [universityId]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (universityId) params.set("university_id", universityId);
    if (departmentId) params.set("department_id", departmentId);
    if (semester) params.set("semester", semester);

    apiFetch<PublicStudentSummary[]>(`/students?${params.toString()}`)
      .then(setStudents)
      .catch(() => setStudents([]))
      .finally(() => setLoading(false));
  }, [search, universityId, departmentId, semester]);

  return (
    <main className="flex-1">
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-14">
          <div className="flex items-center gap-4 mb-4">
            <span className="inline-block w-10 h-px bg-primary" aria-hidden="true" />
            <span className="font-label text-label-sm uppercase text-primary">
              BUILDERS &amp; RESEARCHERS.
            </span>
          </div>
          <h1 className="font-title text-display-hero-mobile md:text-display-hero uppercase text-on-surface leading-none tracking-tight">
            STUDENT COMMUNITY<span className="text-primary">.</span>
          </h1>
          <p className="font-headline text-display-serif-md-mobile md:text-display-serif-md italic text-on-surface mt-4">
            &ldquo;Meet the undergraduates shaping Pakistan&apos;s technical landscape.&rdquo;
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md mt-8 pt-6 border-t border-divider-line">
            <input
              id="students-search"
              name="search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name or skill..."
              aria-label="Search student name or skill"
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
            <select
              id="students-university"
              name="university_id"
              value={universityId}
              onChange={(e) => {
                setUniversityId(e.target.value);
                setDepartmentId("");
              }}
              aria-label="Filter by university"
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">All Universities</option>
              {universities.map((u) => (
                <option key={u.id} value={String(u.id)}>
                  {u.name}
                </option>
              ))}
            </select>
            <select
              id="students-department"
              name="department_id"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              aria-label="Filter by department"
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              id="students-semester"
              name="semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              aria-label="Filter by semester"
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">All Semesters</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={String(s)}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="w-full py-10 md:py-12">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          {loading ? (
            <CardGridSkeleton count={6} />
          ) : students.length === 0 ? (
            <EmptyState
              title="No matching students found"
              description="Try clearing your search or university/semester filters."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch("");
                setUniversityId("");
                setDepartmentId("");
                setSemester("");
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-divider-line">
              {students.map((st) => {
                const skills = (st.skills || "")
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, 4);
                return (
                  <Link
                    key={st.id}
                    href={`/students/${st.id}`}
                    className="p-8 border-r border-b border-divider-line flex flex-col justify-between gap-6 hover:bg-surface-container transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      {st.avatar_url ? (
                        <img
                          src={st.avatar_url}
                          alt={st.full_name}
                          className="h-12 w-12 rounded-full object-cover border border-on-surface shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-dark-surface text-pure-white flex items-center justify-center font-headline text-headline-sm shrink-0">
                          {getInitials(st.full_name)}
                        </div>
                      )}
                      <div className="flex flex-col items-end gap-1">
                        {st.semester && (
                          <span className="font-label text-label-sm uppercase text-on-surface-variant">
                            Semester {st.semester}
                          </span>
                        )}
                        <span
                          className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant tabular-nums"
                          title="Profile views"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {st.profile_view_count ?? 0}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h2 className="font-headline text-headline-md text-on-surface">
                        {st.full_name}
                      </h2>
                      <p className="font-body text-body-sm text-primary mt-0.5">
                        {st.university?.name || "University"} · {st.department?.name || "Dept."}
                      </p>
                      {st.degree_program && (
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {st.degree_program}
                        </p>
                      )}
                      {st.bio && (
                        <p className="font-body text-body-md text-on-surface-variant mt-3 line-clamp-2">
                          {st.bio}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-3 border-t border-divider-line">
                      {skills.length > 0 ? (
                        skills.map((sk) => (
                          <span
                            key={sk}
                            className="border border-divider-line px-2 py-0.5 font-label text-label-sm text-on-surface"
                          >
                            {sk}
                          </span>
                        ))
                      ) : (
                        <span className="font-body text-body-sm text-on-surface-variant">
                          View Profile →
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
