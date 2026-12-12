"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ProjectListItem } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectRowSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";

export default function SavedProjectsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    apiFetch<ProjectListItem[]>("/bookmarks")
      .then(setProjects)
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [user]);

  const handleUnsave = async (projectId: number) => {
    await apiFetch(`/projects/${projectId}/bookmark`, { method: "DELETE" });
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  if (authLoading || !user) {
    return (
      <main className="flex-1 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-12">
        <ProjectRowSkeleton />
      </main>
    );
  }

  return (
    <main className="flex-1">
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-14">
          <span className="font-label text-label-sm uppercase text-primary">
            BOOKMARKED ARCHIVE
          </span>
          <h1 className="font-headline text-display-serif-lg-mobile md:text-display-serif-lg text-on-surface mt-2">
            Saved Projects
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Projects you bookmarked for reference, inspiration, or collaboration.
          </p>
        </div>
      </section>

      <section className="w-full py-10 md:py-12">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          {loading ? (
            <>
              <ProjectRowSkeleton />
              <ProjectRowSkeleton />
            </>
          ) : projects.length === 0 ? (
            <EmptyState
              title="No saved projects yet"
              description="Browse the discovery archive and click Save on any project to bookmark it here."
              actionLabel="Explore Projects →"
              actionHref="/discover"
            />
          ) : (
            <div className="divide-y divide-divider-line border-t border-b border-divider-line">
              {projects.map((p, idx) => (
                <div key={p.id} className="relative">
                  <ProjectCard project={p} index={idx} />
                  <div className="pb-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleUnsave(p.id)}
                      className="font-label text-label-sm uppercase text-error hover:underline"
                    >
                      Remove from Saved
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
