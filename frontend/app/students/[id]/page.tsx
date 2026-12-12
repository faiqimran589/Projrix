"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch, PublicStudentDetail } from "@/lib/api";
import { getInitials } from "@/lib/utils";
import { TechChip } from "@/components/TechChip";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";

export default function StudentProfilePage() {
  const params = useParams();
  const studentId = String(params?.id || "");
  const [student, setStudent] = useState<PublicStudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!studentId) return;
    apiFetch<PublicStudentDetail>(`/students/${studentId}`)
      .then(setStudent)
      .catch((err) => setError(err instanceof Error ? err.message : "Student not found"))
      .finally(() => setLoading(false));
  }, [studentId]);

  if (loading) {
    return (
      <main className="flex-1 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-14">
        <div className="h-24 w-24 rounded-full bg-surface-container animate-pulse" />
      </main>
    );
  }

  if (error || !student) {
    return (
      <main className="flex-1 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-14">
        <EmptyState
          title="Student profile not found"
          description={error || "This profile does not exist."}
          actionLabel="Explore Projects"
          actionHref="/discover"
        />
      </main>
    );
  }

  const skillList = (student.skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <main className="flex-1">
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-14">
          <Link
            href="/discover"
            className="font-label text-label-md text-on-surface-variant hover:text-primary"
          >
            ← Back to Discover
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start mt-6">
            <div className="lg:col-span-8 flex flex-col sm:flex-row items-start gap-6">
              {student.avatar_url ? (
                <img
                  src={student.avatar_url}
                  alt={student.full_name}
                  className="h-24 w-24 rounded-full object-cover border border-on-surface shrink-0"
                />
              ) : (
                <div className="h-24 w-24 rounded-full bg-dark-surface text-pure-white flex items-center justify-center font-headline text-display-serif-md shrink-0">
                  {getInitials(student.full_name)}
                </div>
              )}

              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-label text-label-sm uppercase text-primary">
                    Student Builder
                  </span>
                </div>
                <h1 className="font-headline text-display-serif-lg-mobile md:text-display-serif-lg text-on-surface">
                  {student.full_name}
                </h1>
                <p className="font-title text-title-md text-on-surface-variant">
                  {student.university?.name || "University"} ·{" "}
                  {student.department?.name || "Department"} ·{" "}
                  {student.degree_program || "Degree"}
                  {student.semester ? ` · Semester ${student.semester}` : ""}
                </p>
                {student.bio && (
                  <p className="font-body text-body-md text-on-surface max-w-prose pt-2">
                    {student.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 lg:border-l lg:border-divider-line lg:pl-8 flex flex-col gap-5">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-2">
                  Technical Skills
                </span>
                {skillList.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skillList.map((sk) => (
                      <TechChip key={sk} name={sk} />
                    ))}
                  </div>
                ) : (
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Not listed yet
                  </span>
                )}
              </div>

              <div className="pt-4 border-t border-divider-line flex flex-wrap gap-3">
                {student.github_url && (
                  <a
                    href={student.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-on-surface px-5 py-2 font-label text-label-md text-on-surface hover:bg-surface-container"
                  >
                    GitHub →
                  </a>
                )}
                {student.linkedin_url && (
                  <a
                    href={student.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-on-surface px-5 py-2 font-label text-label-md text-on-surface hover:bg-surface-container"
                  >
                    LinkedIn →
                  </a>
                )}
                {student.portfolio_url && (
                  <a
                    href={student.portfolio_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-on-surface px-5 py-2 font-label text-label-md text-on-surface hover:bg-surface-container"
                  >
                    Portfolio →
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-10 md:py-12">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          <h2 className="font-headline text-headline-lg text-on-surface pb-6 border-b border-divider-line">
            Published Projects ({student.projects.length})
          </h2>
          {student.projects.length === 0 ? (
            <p className="py-8 font-body text-body-md text-on-surface-variant">
              No projects published yet.
            </p>
          ) : (
            <div className="divide-y divide-divider-line border-b border-divider-line">
              {student.projects.map((p) => (
                <article
                  key={p.id}
                  className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={p.status} />
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {p.university_name} · {p.department_name} · Sem {p.semester}
                      </span>
                    </div>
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
                    className="font-label text-label-lg text-primary underline underline-offset-4 shrink-0"
                  >
                    View Project →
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
