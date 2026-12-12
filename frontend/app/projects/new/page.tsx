"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ProjectForm } from "@/components/ProjectForm";

export default function NewProjectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    } else if (!loading && user && !user.profile_completed) {
      router.replace("/complete-profile");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <main className="flex-1 max-w-[1040px] mx-auto px-gutter-lg md:px-page-margin py-14">
        <div className="h-8 w-48 bg-surface-container animate-pulse" />
      </main>
    );
  }

  return (
    <main className="flex-1 py-10 md:py-14">
      <div className="max-w-[1040px] mx-auto px-gutter-lg md:px-page-margin">
        <div className="pb-8 border-b border-divider-line">
          <span className="font-label text-label-sm uppercase text-primary">
            PROJECT SUBMISSION.
          </span>
          <h1 className="font-title text-display-hero-mobile md:text-display-serif-lg text-on-surface mt-2">
            Submit a Student Project
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Publish your academic build, FYP, or semester prototype to the national discovery archive.
          </p>
        </div>

        <ProjectForm mode="create" />
      </div>
    </main>
  );
}
