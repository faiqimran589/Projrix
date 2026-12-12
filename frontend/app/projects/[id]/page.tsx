"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Bookmark, Eye, Flag, Pencil, Trash2, X } from "lucide-react";
import { apiFetch, ProjectDetail, ProjectListItem } from "@/lib/api";
import { REPORT_REASONS } from "@/lib/constants";
import { useAuth } from "@/lib/auth-context";
import { extractYouTubeEmbedUrl } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { TechChip } from "@/components/TechChip";
import { ContributorList } from "@/components/ContributorList";
import { Timeline } from "@/components/Timeline";
import { EmptyState } from "@/components/EmptyState";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const projectId = String(params?.id || "");

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [similar, setSimilar] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImage, setActiveImage] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);

  // Report modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState("");
  const [reportMsg, setReportMsg] = useState<string | null>(null);

  // Add update state (owner)
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateBody, setUpdateBody] = useState("");
  const [updateBusy, setUpdateBusy] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    Promise.all([
      apiFetch<ProjectDetail>(`/projects/${projectId}`),
      apiFetch<ProjectListItem[]>(`/projects/${projectId}/similar`),
    ])
      .then(([proj, sim]) => {
        setProject(proj);
        setBookmarked(proj.is_bookmarked);
        setSimilar(sim);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Project not found"))
      .finally(() => setLoading(false));
  }, [projectId]);

  const isOwner = Boolean(user && project && (user.id === project.owner_id || user.role === "admin"));
  const youtubeEmbed = extractYouTubeEmbedUrl(project?.demo_video_url);

  const toggleBookmark = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!project || bookmarkBusy) return;
    setBookmarkBusy(true);
    try {
      if (bookmarked) {
        await apiFetch(`/projects/${project.id}/bookmark`, { method: "DELETE" });
        setBookmarked(false);
      } else {
        await apiFetch(`/projects/${project.id}/bookmark`, { method: "POST" });
        setBookmarked(true);
      }
    } finally {
      setBookmarkBusy(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!project) return;
    try {
      await apiFetch(`/projects/${project.id}/report`, {
        method: "POST",
        body: JSON.stringify({ reason: reportReason, details: reportDetails }),
      });
      setReportMsg("Report submitted to moderators. Thank you.");
      setReportDetails("");
    } catch (err) {
      setReportMsg(err instanceof Error ? err.message : "Failed to submit report");
    }
  };

  const handleAddUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !updateTitle.trim() || !updateBody.trim()) return;
    setUpdateBusy(true);
    try {
      const created = await apiFetch<ProjectDetail["updates"][number]>(
        `/projects/${project.id}/updates`,
        {
          method: "POST",
          body: JSON.stringify({ title: updateTitle.trim(), body: updateBody.trim() }),
        }
      );
      setProject({ ...project, updates: [created, ...project.updates] });
      setUpdateTitle("");
      setUpdateBody("");
    } finally {
      setUpdateBusy(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!project || !window.confirm("Delete this project permanently?")) return;
    await apiFetch(`/projects/${project.id}`, { method: "DELETE" });
    router.push("/my-projects");
  };

  if (loading) {
    return (
      <main className="flex-1 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-14">
        <div className="animate-pulse flex flex-col gap-6">
          <div className="h-4 w-32 bg-surface-container" />
          <div className="h-12 w-2/3 bg-surface-container" />
          <div className="h-24 w-full bg-surface-container" />
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="flex-1 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-16">
        <EmptyState
          title="Project not found"
          description={error || "This project may have been removed."}
          actionLabel="Back to Discover"
          actionHref="/discover"
        />
      </main>
    );
  }

  return (
    <main className="flex-1">
      {/* MAGAZINE EDITORIAL PROJECT HEADER */}
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/discover"
              className="font-label text-label-md text-on-surface-variant hover:text-primary"
            >
              ← Back to Explore Projects
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={toggleBookmark}
                disabled={bookmarkBusy}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-label text-label-md transition-colors ${
                  bookmarked
                    ? "border-primary bg-primary text-on-primary"
                    : "border-on-surface bg-surface text-on-surface hover:bg-surface-container"
                }`}
              >
                <Bookmark className="w-4 h-4" />
                {bookmarked ? "Saved" : "Save"}
              </button>

              <Dialog.Root open={reportOpen} onOpenChange={setReportOpen}>
                <Dialog.Trigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-divider-line px-4 py-1.5 font-label text-label-md text-on-surface-variant hover:border-error hover:text-error transition-colors"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Report
                  </button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 bg-dark-surface/60 z-50" />
                  <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-pure-white border border-on-surface p-6">
                    <div className="flex items-center justify-between pb-3 border-b border-divider-line">
                      <Dialog.Title className="font-headline text-headline-md text-on-surface">
                        Report Project
                      </Dialog.Title>
                      <Dialog.Close asChild>
                        <button type="button" aria-label="Close" className="text-on-surface-variant hover:text-on-surface">
                          <X className="w-5 h-5" />
                        </button>
                      </Dialog.Close>
                    </div>
                    <form onSubmit={handleReportSubmit} className="flex flex-col gap-4 pt-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-sm uppercase text-on-surface">
                          Reason
                        </span>
                        <select
                          value={reportReason}
                          onChange={(e) => setReportReason(e.target.value)}
                          className="rounded border border-divider-line bg-surface px-3 py-2 font-body text-body-md"
                        >
                          {REPORT_REASONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-sm uppercase text-on-surface">
                          Additional Details
                        </span>
                        <textarea
                          rows={3}
                          value={reportDetails}
                          onChange={(e) => setReportDetails(e.target.value)}
                          placeholder="Provide context for moderators..."
                          className="rounded border border-divider-line bg-surface px-3 py-2 font-body text-body-md"
                        />
                      </label>
                      {reportMsg && (
                        <p className="font-body text-body-sm text-primary">{reportMsg}</p>
                      )}
                      <div className="flex justify-end gap-3">
                        <Dialog.Close asChild>
                          <button
                            type="button"
                            className="rounded-full border border-divider-line px-4 py-2 font-label text-label-md"
                          >
                            Close
                          </button>
                        </Dialog.Close>
                        <button
                          type="submit"
                          className="rounded-full bg-primary px-5 py-2 text-on-primary font-label text-label-md hover:bg-primary-hover"
                        >
                          Submit Report
                        </button>
                      </div>
                    </form>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>

              {isOwner && (
                <>
                  <Link
                    href={`/projects/${project.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-on-surface px-4 py-1.5 font-label text-label-md text-on-surface hover:bg-surface-container"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={handleDeleteProject}
                    className="inline-flex items-center gap-1.5 rounded-full border border-error px-4 py-1.5 font-label text-label-md text-error hover:bg-primary-tint"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-4">
                <StatusBadge status={project.status} />
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  · {project.category}
                </span>
                <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant tabular-nums">
                  <Eye className="w-4 h-4" />
                  {project.view_count} views
                </span>
              </div>

              <h1 className="font-headline text-display-serif-lg-mobile md:text-display-serif-lg text-on-surface leading-tight text-balance">
                {project.title}
              </h1>

              <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                {project.short_description}
              </p>
            </div>

            {/* Metadata Column */}
            <div className="lg:col-span-4 lg:border-l lg:border-divider-line lg:pl-8 flex flex-col gap-4">
              <div className="pb-3 border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  University &amp; Department
                </span>
                <Link
                  href={`/universities/${project.university.id}`}
                  className="font-title text-title-md text-on-surface hover:text-primary"
                >
                  {project.university.name} · {project.department.name}
                </Link>
              </div>

              <div className="pb-3 border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  Degree &amp; Semester
                </span>
                <span className="font-body text-body-md text-on-surface">
                  {project.degree_program} · Semester {project.semester}
                  {project.section ? ` (Section ${project.section})` : ""}
                </span>
              </div>

              <div className="pb-3 border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  Published By
                </span>
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <Link
                    href={`/students/${project.owner.id}`}
                    className="font-label text-label-md text-primary underline underline-offset-4"
                  >
                    {project.owner.full_name}
                  </Link>
                </div>
              </div>

              {project.contributors.length > 0 && (
                <div className="pb-3 border-b border-divider-line">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                    Contributors
                  </span>
                  <ContributorList contributors={project.contributors} />
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-primary px-5 py-2.5 text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors"
                  >
                    GitHub Repository →
                  </a>
                )}
                {youtubeEmbed && (
                  <a
                    href="#demo-area"
                    className="rounded-full border border-on-surface px-5 py-2.5 text-on-surface font-label text-label-md hover:bg-surface-container transition-colors"
                  >
                    Demo Video ↓
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCREENSHOT GALLERY */}
      {project.images.length > 0 && (
        <section className="w-full border-b border-divider-line bg-surface-container/40">
          <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-8">
            <span className="font-label text-label-sm uppercase text-primary block mb-4">
              Project Gallery
            </span>
            <div className="border border-divider-line bg-pure-white p-2">
              <img
                src={project.images[activeImage]?.url}
                alt={project.images[activeImage]?.caption || project.title}
                className="w-full max-h-[480px] object-contain mx-auto bg-dark-surface/5"
              />
            </div>
            {project.images.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
                {project.images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`border p-1 shrink-0 ${
                      activeImage === i ? "border-primary border-2" : "border-divider-line"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.caption || `Thumbnail ${i + 1}`}
                      className="h-16 w-28 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* NARRATIVE & SIDEBAR */}
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
            {/* Left Editorial Narrative */}
            <div className="lg:col-span-7 flex flex-col gap-10">
              {project.problem_statement && (
                <div className="flex flex-col gap-3">
                  <span className="font-label text-label-sm uppercase text-primary">
                    01 / Problem Statement
                  </span>
                  <h2 className="font-headline text-headline-lg text-on-surface">
                    Why this project was built
                  </h2>
                  <p className="font-body text-body-md text-on-surface text-pretty max-w-prose whitespace-pre-line">
                    {project.problem_statement}
                  </p>
                </div>
              )}

              {project.objectives && (
                <div className="flex flex-col gap-3 pt-8 border-t border-divider-line">
                  <span className="font-label text-label-sm uppercase text-primary">
                    02 / Objectives
                  </span>
                  <h2 className="font-headline text-headline-lg text-on-surface">
                    Core engineering goals
                  </h2>
                  <p className="font-body text-body-md text-on-surface text-pretty max-w-prose whitespace-pre-line">
                    {project.objectives}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-8 border-t border-divider-line">
                <span className="font-label text-label-sm uppercase text-primary">
                  03 / Detailed Explanation
                </span>
                <h2 className="font-headline text-headline-lg text-on-surface">
                  Architecture &amp; methodology
                </h2>
                <p className="font-body text-body-md text-on-surface text-pretty max-w-prose whitespace-pre-line">
                  {project.description}
                </p>
              </div>

              {(project.challenges || project.learnings) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-divider-line">
                  {project.challenges && (
                    <div className="flex flex-col gap-2">
                      <span className="font-label text-label-sm uppercase text-primary">
                        Challenges
                      </span>
                      <p className="font-body text-body-md text-on-surface text-pretty">
                        {project.challenges}
                      </p>
                    </div>
                  )}
                  {project.learnings && (
                    <div className="flex flex-col gap-2">
                      <span className="font-label text-label-sm uppercase text-primary">
                        Key Learnings
                      </span>
                      <p className="font-body text-body-md text-on-surface text-pretty">
                        {project.learnings}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Development Journey Timeline */}
              <div className="pt-8 border-t border-divider-line flex flex-col gap-5">
                <div>
                  <span className="font-label text-label-sm uppercase text-primary">
                    04 / Development Journey
                  </span>
                  <h2 className="font-headline text-headline-lg text-on-surface mt-1">
                    Project Updates Timeline
                  </h2>
                </div>

                {isOwner && (
                  <form
                    onSubmit={handleAddUpdate}
                    className="border border-divider-line bg-surface-container/60 p-5 flex flex-col gap-3"
                  >
                    <span className="font-label text-label-sm uppercase text-on-surface">
                      Post a New Update
                    </span>
                    <input
                      type="text"
                      required
                      value={updateTitle}
                      onChange={(e) => setUpdateTitle(e.target.value)}
                      placeholder="Milestone title (e.g. Hardware PCB v2 tested)"
                      className="rounded border border-divider-line bg-pure-white px-3 py-2 font-body text-body-md"
                    />
                    <textarea
                      rows={2}
                      required
                      value={updateBody}
                      onChange={(e) => setUpdateBody(e.target.value)}
                      placeholder="Describe progress, benchmarks, or next steps..."
                      className="rounded border border-divider-line bg-pure-white px-3 py-2 font-body text-body-md"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={updateBusy}
                        className="rounded-full bg-primary px-5 py-2 text-on-primary font-label text-label-md hover:bg-primary-hover disabled:opacity-50"
                      >
                        {updateBusy ? "Posting..." : "Add Update"}
                      </button>
                    </div>
                  </form>
                )}

                <Timeline updates={project.updates} />
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="lg:col-span-5 lg:border-l lg:border-divider-line lg:pl-10 flex flex-col gap-8">
              <div>
                <span className="font-label text-label-sm uppercase text-primary block mb-3">
                  Technologies Used
                </span>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.length > 0 ? (
                    project.technologies.map((t) => <TechChip key={t.id} name={t.name} />)
                  ) : (
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Not specified
                    </span>
                  )}
                </div>
              </div>

              <div id="demo-area" className="pt-6 border-t border-divider-line">
                <span className="font-label text-label-sm uppercase text-primary block mb-3">
                  Demo Media Area
                </span>
                {youtubeEmbed ? (
                  <div className="aspect-video w-full border border-on-surface bg-dark-surface">
                    <iframe
                      src={youtubeEmbed}
                      title={`${project.title} Demo Video`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="bg-dark-surface text-pure-white p-8 flex flex-col justify-between gap-6 min-h-[200px] relative overflow-hidden">
                    <svg
                      viewBox="0 0 320 180"
                      className="absolute right-0 bottom-0 w-48 h-auto opacity-30 pointer-events-none"
                      aria-hidden="true"
                    >
                      <circle cx="240" cy="120" r="90" fill="#741F35" />
                      <circle cx="190" cy="70" r="55" fill="none" stroke="#F5F1E9" strokeWidth="1" />
                    </svg>
                    <span className="font-label text-label-sm uppercase text-divider-line relative z-10">
                      Demo Video
                    </span>
                    <p className="font-headline text-headline-md text-pure-white relative z-10">
                      No YouTube demo video linked for this entry yet.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIMILAR PROJECTS */}
      {similar.length > 0 && (
        <section className="w-full py-12">
          <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
            <div className="flex items-center justify-between pb-6 border-b border-divider-line">
              <h2 className="font-headline text-headline-lg text-on-surface">Similar Projects</h2>
              <Link
                href="/discover"
                className="font-label text-label-lg text-primary underline underline-offset-4"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-divider-line pt-6">
              {similar.map((s, idx) => (
                <article
                  key={s.id}
                  className={`py-4 ${idx === 0 ? "md:pr-6" : idx === 1 ? "md:px-6" : "md:pl-6"} flex flex-col gap-2`}
                >
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {s.university.name} · {s.department.name}
                  </span>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    <Link href={`/projects/${s.id}`} className="hover:text-primary">
                      {s.title}
                    </Link>
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {s.short_description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
