"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch, ProjectDetail } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { ProjectForm } from "@/components/ProjectForm";
import { EmptyState } from "@/components/EmptyState";

export default function EditProjectPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const projectId = String(params?.id || "");

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!projectId || !user) return;
    apiFetch<ProjectDetail>(`/projects/${projectId}`)
      .then((p) => {
        if (p.owner_id !== user.id && user.role !== "admin") {
          setError("You can only edit your own projects.");
        } else {
          setProject(p);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Project not found"))
      .finally(() => setLoading(false));
  }, [projectId, user]);

  if (authLoading || loading) {
    return (
      <main className="flex-1 max-w-[1040px] mx-auto px-gutter-lg md:px-page-margin py-14">
        <div className="h-8 w-48 bg-surface-container animate-pulse" />
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="flex-1 max-w-[1040px] mx-auto px-gutter-lg md:px-page-margin py-14">
        <EmptyState
          title="Cannot edit project"
          description={error || "Project not found."}
          actionLabel="Back to My Projects"
          actionHref="/my-projects"
        />
      </main>
    );
  }

  return (
    <main className="flex-1 py-10 md:py-14">
      <div className="max-w-[1040px] mx-auto px-gutter-lg md:px-page-margin">
        <div className="pb-8 border-b border-divider-line">
          <span className="font-label text-label-sm uppercase text-primary">
            EDIT PROJECT.
          </span>
          <h1 className="font-title text-display-hero-mobile md:text-display-serif-lg text-on-surface mt-2">
            {project.title}
          </h1>
        </div>
        <ProjectForm mode="edit" initialProject={project} />
      </div>
    </main>
  );
}
