"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch, ProjectListItem } from "@/lib/api";
import { PROJECT_STATUSES } from "@/lib/constants";
import { useAuth } from "@/lib/auth-context";
import { StatusBadge } from "@/components/StatusBadge";
import { ProjectRowSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";

export default function MyProjectsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ProjectListItem | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [user, authLoading, router]);

  const loadProjects = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const items = await apiFetch<ProjectListItem[]>("/projects/mine");
      setProjects(items);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleStatusChange = async (projectId: number, newStatus: string) => {
    await apiFetch(`/projects/${projectId}`, {
      method: "PUT",
      body: JSON.stringify({ status: newStatus }),
    });
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, status: newStatus } : p))
    );
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await apiFetch(`/projects/${deleteTarget.id}`, { method: "DELETE" });
    setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  if (authLoading || !user) {
    return (
      <main className="flex-1 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-12">
        <ProjectRowSkeleton />
      </main>
    );
  }

  const totalCount = projects.length;
  const ideaCount = projects.filter((p) => p.status === "idea").length;
  const inProgressCount = projects.filter((p) => p.status === "in_progress").length;
  const completedCount = projects.filter((p) => p.status === "completed").length;

  return (
    <main className="flex-1">
      {/* HEADER + SUMMARY CARDS */}
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
            <div className="lg:col-span-6 flex flex-col gap-3">
              <span className="font-label text-label-sm uppercase text-primary">
                STUDENT WORKSPACE
              </span>
              <h1 className="font-headline text-display-serif-lg-mobile md:text-display-serif-lg text-on-surface">
                Welcome back, {user.full_name}.
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                {user.university?.name || "University"} · {user.department?.name || "Department"} ·{" "}
                {user.degree_program || "Degree"}
                {user.semester ? ` · Semester ${user.semester}` : ""}
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-4 border border-divider-line divide-x divide-divider-line">
              <div className="p-4">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  Total
                </span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {totalCount}
                </span>
              </div>
              <div className="p-4">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  Idea
                </span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {ideaCount}
                </span>
              </div>
              <div className="p-4">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  In Progress
                </span>
                <span className="font-headline text-headline-lg text-primary tabular-nums">
                  {inProgressCount}
                </span>
              </div>
              <div className="p-4">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  Completed
                </span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {completedCount}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-8 mt-8 border-t border-divider-line">
            <Link
              href="/my-projects"
              className="font-label text-label-lg text-primary underline underline-offset-8"
            >
              My Projects
            </Link>
            <Link
              href="/saved"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface"
            >
              Saved Projects
            </Link>
            <Link
              href="/settings/profile"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface"
            >
              Edit Profile &amp; Settings
            </Link>
          </div>
        </div>
      </section>

      {/* PROJECT LIST */}
      <section className="w-full py-10 md:py-12">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          <div className="flex items-center justify-between pb-6 border-b border-divider-line">
            <h2 className="font-headline text-headline-lg text-on-surface">My Projects</h2>
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Project
            </Link>
          </div>

          {loading ? (
            <>
              <ProjectRowSkeleton />
              <ProjectRowSkeleton />
            </>
          ) : projects.length === 0 ? (
            <EmptyState
              title="You haven't published any projects yet"
              description="Document your semester builds, FYP, or lab prototypes so students across Pakistan can discover them."
              actionLabel="Publish Your First Project →"
              actionHref="/projects/new"
            />
          ) : (
            <div className="divide-y divide-divider-line border-b border-divider-line">
              {projects.map((p) => (
                <article
                  key={p.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                >
                  <div className="md:col-span-5">
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {p.category} · Semester {p.semester} · {p.view_count} views
                    </span>
                    <h3 className="font-headline text-headline-md text-on-surface mt-1">
                      <Link href={`/projects/${p.id}`} className="hover:text-primary">
                        {p.title}
                      </Link>
                    </h3>
                  </div>

                  <div className="md:col-span-3 flex items-center gap-3">
                    <StatusBadge status={p.status} />
                    <select
                      aria-label={`Change status for ${p.title}`}
                      value={p.status}
                      onChange={(e) => handleStatusChange(p.id, e.target.value)}
                      className="rounded border border-divider-line bg-pure-white px-2 py-1 font-body text-body-sm"
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-4 flex flex-wrap items-center md:justify-end gap-4">
                    <Link
                      href={`/projects/${p.id}#updates`}
                      className="font-label text-label-md text-on-surface hover:text-primary underline underline-offset-4"
                    >
                      Add Update
                    </Link>
                    <Link
                      href={`/projects/${p.id}/edit`}
                      className="inline-flex items-center gap-1 font-label text-label-md text-on-surface hover:text-primary"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="inline-flex items-center gap-1 font-label text-label-md text-error hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      <Dialog.Root open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-dark-surface/60 z-50" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-pure-white border border-on-surface p-6">
            <Dialog.Title className="font-headline text-headline-md text-on-surface">
              Delete Project?
            </Dialog.Title>
            <Dialog.Description className="font-body text-body-md text-on-surface-variant mt-2">
              Are you sure you want to permanently delete &ldquo;{deleteTarget?.title}&rdquo;? This cannot be undone.
            </Dialog.Description>
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-divider-line px-4 py-2 font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-full bg-error px-5 py-2 text-on-error font-label text-label-md"
              >
                Delete Project
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}
