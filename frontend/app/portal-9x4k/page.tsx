"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, ReportItem } from "@/lib/api";
import { PROJECT_STATUSES } from "@/lib/constants";
import { useAuth } from "@/lib/auth-context";
import { formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/EmptyState";

interface AdminOverview {
  total_students: number;
  total_projects: number;
  approved_projects: number;
  pending_projects: number;
  rejected_projects: number;
  completed_projects: number;
  in_progress_projects: number;
  total_universities: number;
  total_departments: number;
  open_reports: number;
}

interface AdminStudent {
  id: number;
  full_name: string;
  email: string;
  phone_number?: string | null;
  role: string;
  is_blocked: boolean;
  university_name?: string | null;
  department_name?: string | null;
  degree_program?: string | null;
  semester?: number | null;
  project_count: number;
  created_at: string;
}

interface AdminProject {
  id: number;
  title: string;
  status: string;
  approval_status: string;
  is_featured: boolean;
  category: string;
  semester: number;
  view_count: number;
  university_name: string;
  department_name: string;
  owner_name: string;
  owner_email: string;
  created_at: string;
}

interface AdminUniversity {
  id: number;
  name: string;
  city: string;
  project_count: number;
}

type AdminTab = "overview" | "projects" | "students" | "universities" | "reports";

export default function AdminPortalPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [universities, setUniversities] = useState<AdminUniversity[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);

  const [studentSearch, setStudentSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [newUniName, setNewUniName] = useState("");
  const [newUniCity, setNewUniCity] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.replace("/");
    }
  }, [user, authLoading, router]);

  const loadAll = useCallback(async () => {
    if (!user || user.role !== "admin") return;
    try {
      const [ov, sts, projs, unis, reps] = await Promise.all([
        apiFetch<AdminOverview>("/admin/overview"),
        apiFetch<AdminStudent[]>("/admin/students"),
        apiFetch<AdminProject[]>("/admin/projects"),
        apiFetch<AdminUniversity[]>("/admin/universities"),
        apiFetch<ReportItem[]>("/admin/reports"),
      ]);
      setOverview(ov);
      setStudents(sts);
      setProjects(projs);
      setUniversities(unis);
      setReports(reps);
    } catch {
      // Unauthorized or network error
    }
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateProject = async (id: number, patch: Record<string, string | boolean>) => {
    await apiFetch(`/admin/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    setActionMsg("Project updated.");
    loadAll();
  };

  const toggleBlockStudent = async (student: AdminStudent) => {
    const nextBlocked = !student.is_blocked;
    const actionLabel = nextBlocked ? "Block" : "Unblock";
    if (!window.confirm(`${actionLabel} student account "${student.full_name}"?`)) return;
    await apiFetch(`/admin/students/${student.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_blocked: nextBlocked }),
    });
    setActionMsg(nextBlocked ? "Student blocked." : "Student unblocked.");
    loadAll();
  };

  const deleteProject = async (id: number, title: string) => {
    if (!window.confirm(`Permanently delete "${title}"?`)) return;
    await apiFetch(`/admin/projects/${id}`, { method: "DELETE" });
    setActionMsg("Project deleted.");
    loadAll();
  };

  const deleteStudent = async (id: number, name: string) => {
    if (!window.confirm(`Delete student account "${name}" and all their projects?`)) return;
    await apiFetch(`/admin/students/${id}`, { method: "DELETE" });
    setActionMsg("Student removed.");
    loadAll();
  };

  const addUniversity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUniName.trim()) return;
    await apiFetch("/admin/universities", {
      method: "POST",
      body: JSON.stringify({
        name: newUniName.trim(),
        city: newUniCity.trim() || "Pakistan",
      }),
    });
    setNewUniName("");
    setNewUniCity("");
    setActionMsg("University saved.");
    loadAll();
  };

  const deleteUniversity = async (id: number, name: string) => {
    if (!window.confirm(`Delete university "${name}"?`)) return;
    try {
      await apiFetch(`/admin/universities/${id}`, { method: "DELETE" });
      setActionMsg("University removed.");
      loadAll();
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : "Could not delete university");
    }
  };

  const handleReportAction = async (
    reportId: number,
    status: "resolved" | "dismissed",
    removeProject = false
  ) => {
    if (removeProject && !window.confirm("Remove this reported project permanently?")) return;
    await apiFetch(`/admin/reports/${reportId}`, {
      method: "PATCH",
      body: JSON.stringify({ status, remove_project: removeProject }),
    });
    setActionMsg("Report updated.");
    loadAll();
  };

  if (authLoading || !user || user.role !== "admin") {
    return (
      <main className="flex-1 max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-12">
        <div className="h-8 w-48 bg-surface-container animate-pulse" />
      </main>
    );
  }

  const filteredStudents = students.filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.full_name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.phone_number || "").toLowerCase().includes(q)
    );
  });

  const filteredProjects = projects.filter((p) => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.university_name.toLowerCase().includes(q) ||
      p.owner_name.toLowerCase().includes(q)
    );
  });

  return (
    <main className="flex-1">
      <section className="w-full border-b border-divider-line bg-dark-surface text-pure-white">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-8 md:py-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-label text-label-sm uppercase text-primary-tint">
              PLATFORM ADMINISTRATION
            </span>
            <h1 className="font-headline text-display-serif-md md:text-display-serif-lg text-pure-white mt-1">
              Control Center
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["overview", "Overview"],
                ["projects", `Projects (${projects.length})`],
                ["students", `Students (${students.length})`],
                ["universities", `Universities (${universities.length})`],
                ["reports", `Reports (${reports.filter((r) => r.status === "open").length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setActionMsg(null);
                }}
                className={`rounded-full px-4 py-1.5 font-label text-label-md border transition-colors ${
                  tab === key
                    ? "bg-primary text-on-primary border-primary"
                    : "border-pure-white/30 text-pure-white hover:border-pure-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full py-10">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin">
          {actionMsg && (
            <div className="mb-6 p-3 border border-primary bg-primary-tint/50 font-label text-label-md text-on-surface flex items-center justify-between">
              <span>{actionMsg}</span>
              <button type="button" onClick={() => setActionMsg(null)} className="text-primary">
                Dismiss
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {tab === "overview" && overview && (
            <div className="grid grid-cols-2 md:grid-cols-4 border-t border-l border-divider-line bg-pure-white">
              <div className="p-6 border-r border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Registered Students
                </span>
                <p className="font-headline text-display-serif-md text-on-surface mt-2 tabular-nums">
                  {overview.total_students}
                </p>
              </div>
              <div className="p-6 border-r border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Total Projects
                </span>
                <p className="font-headline text-display-serif-md text-primary mt-2 tabular-nums">
                  {overview.total_projects}
                </p>
              </div>
              <div className="p-6 border-r border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Universities
                </span>
                <p className="font-headline text-display-serif-md text-on-surface mt-2 tabular-nums">
                  {overview.total_universities}
                </p>
              </div>
              <div className="p-6 border-r border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Open Reports
                </span>
                <p className="font-headline text-display-serif-md text-error mt-2 tabular-nums">
                  {overview.open_reports}
                </p>
              </div>
              <div className="p-6 border-r border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Approved Projects
                </span>
                <p className="font-headline text-headline-lg text-on-surface mt-2 tabular-nums">
                  {overview.approved_projects}
                </p>
              </div>
              <div className="p-6 border-r border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Completed Builds
                </span>
                <p className="font-headline text-headline-lg text-on-surface mt-2 tabular-nums">
                  {overview.completed_projects}
                </p>
              </div>
              <div className="p-6 border-r border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  In Progress
                </span>
                <p className="font-headline text-headline-lg text-on-surface mt-2 tabular-nums">
                  {overview.in_progress_projects}
                </p>
              </div>
              <div className="p-6 border-r border-b border-divider-line">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Departments
                </span>
                <p className="font-headline text-headline-lg text-on-surface mt-2 tabular-nums">
                  {overview.total_departments}
                </p>
              </div>
            </div>
          )}

          {/* PROJECTS TAB */}
          {tab === "projects" && (
            <div className="flex flex-col gap-4">
              <input
                type="search"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder="Search projects by title, university, or owner..."
                className="max-w-md rounded border border-divider-line bg-pure-white px-3.5 py-2 font-body text-body-md"
              />
              <div className="overflow-x-auto border border-divider-line bg-pure-white">
                <table className="w-full min-w-[640px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-on-surface bg-surface-container font-label text-label-sm uppercase">
                      <th className="p-3.5">Project</th>
                      <th className="p-3.5">University &amp; Owner</th>
                      <th className="p-3.5">Stage</th>
                      <th className="p-3.5">Approval</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider-line font-body text-body-sm">
                    {filteredProjects.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3.5">
                          <Link
                            href={`/projects/${p.id}`}
                            className="font-title text-label-lg text-primary underline underline-offset-4"
                          >
                            {p.title}
                          </Link>
                          <p className="text-on-surface-variant">
                            {p.category} · Sem {p.semester} · {p.view_count} views
                          </p>
                        </td>
                        <td className="p-3.5">
                          <p className="text-on-surface">{p.university_name}</p>
                          <p className="text-on-surface-variant">
                            {p.owner_name} ({p.owner_email})
                          </p>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={p.status}
                            onChange={(e) => updateProject(p.id, { status: e.target.value })}
                            className="rounded border border-divider-line bg-surface px-2 py-1"
                          >
                            {PROJECT_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={p.approval_status}
                            onChange={(e) =>
                              updateProject(p.id, { approval_status: e.target.value })
                            }
                            className="rounded border border-divider-line bg-surface px-2 py-1"
                          >
                            <option value="approved">Approved</option>
                            <option value="pending">Pending</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => updateProject(p.id, { is_featured: !p.is_featured })}
                              className={`rounded-full px-3 py-1 font-label text-label-sm border transition-colors ${
                                p.is_featured
                                  ? "bg-primary text-on-primary border-primary"
                                  : "border-divider-line text-on-surface hover:bg-surface-container"
                              }`}
                            >
                              {p.is_featured ? "★ Featured" : "Feature"}
                            </button>
                            <Link
                              href={`/projects/${p.id}/edit`}
                              className="rounded-full border border-on-surface px-3 py-1 font-label text-label-sm hover:bg-surface-container"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => deleteProject(p.id, p.title)}
                              className="rounded-full bg-error px-3 py-1 text-on-error font-label text-label-sm"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STUDENTS TAB (Includes Private Phone Numbers) */}
          {tab === "students" && (
            <div className="flex flex-col gap-4">
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search students by name, email, or phone..."
                className="max-w-md rounded border border-divider-line bg-pure-white px-3.5 py-2 font-body text-body-md"
              />
              <div className="overflow-x-auto border border-divider-line bg-pure-white">
                <table className="w-full min-w-[640px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-on-surface bg-surface-container font-label text-label-sm uppercase">
                      <th className="p-3.5">Student</th>
                      <th className="p-3.5">Email &amp; Phone (Admin Only)</th>
                      <th className="p-3.5">Academic Info</th>
                      <th className="p-3.5">Projects</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider-line font-body text-body-sm">
                    {filteredStudents.map((s) => (
                      <tr key={s.id}>
                        <td className="p-3.5">
                          <Link
                            href={`/students/${s.id}`}
                            className="font-title text-label-lg text-primary underline underline-offset-4"
                          >
                            {s.full_name}
                          </Link>
                          <p className="text-on-surface-variant uppercase text-label-sm">
                            {s.role}
                          </p>
                        </td>
                        <td className="p-3.5">
                          <p className="text-on-surface">{s.email}</p>
                          <p className="text-primary font-semibold">
                            {s.phone_number || "No phone provided"}
                          </p>
                        </td>
                        <td className="p-3.5">
                          <p className="text-on-surface">{s.university_name || "—"}</p>
                          <p className="text-on-surface-variant">
                            {s.department_name || "—"} · {s.degree_program || "—"}
                            {s.semester ? ` · Sem ${s.semester}` : ""}
                          </p>
                        </td>
                        <td className="p-3.5 tabular-nums">{s.project_count}</td>
                        <td className="p-3.5 text-right">
                          {s.id !== user.id && (
                            <div className="inline-flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => toggleBlockStudent(s)}
                                className={`rounded-full px-3 py-1 font-label text-label-sm border ${
                                  s.is_blocked
                                    ? "border-primary text-primary hover:bg-surface-container"
                                    : "border-on-surface text-on-surface hover:bg-surface-container"
                                }`}
                              >
                                {s.is_blocked ? "Unblock" : "Block"}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteStudent(s.id, s.full_name)}
                                className="rounded-full bg-error px-3 py-1 text-on-error font-label text-label-sm"
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* UNIVERSITIES TAB */}
          {tab === "universities" && (
            <div className="flex flex-col gap-6">
              <form
                onSubmit={addUniversity}
                className="flex flex-wrap gap-3 items-end border border-divider-line bg-pure-white p-5"
              >
                <label className="flex flex-col gap-1 flex-1 min-w-[220px]">
                  <span className="font-label text-label-sm uppercase">University Name</span>
                  <input
                    value={newUniName}
                    onChange={(e) => setNewUniName(e.target.value)}
                    placeholder="e.g. Bahria University"
                    className="rounded border border-divider-line bg-surface px-3 py-2 font-body text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1 w-48">
                  <span className="font-label text-label-sm uppercase">City</span>
                  <input
                    value={newUniCity}
                    onChange={(e) => setNewUniCity(e.target.value)}
                    placeholder="Islamabad"
                    className="rounded border border-divider-line bg-surface px-3 py-2 font-body text-body-md"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-full bg-primary px-6 py-2.5 text-on-primary font-label text-label-md hover:bg-primary-hover"
                >
                  Add University
                </button>
              </form>

              <div className="overflow-x-auto border border-divider-line bg-pure-white">
                <table className="w-full min-w-[640px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-on-surface bg-surface-container font-label text-label-sm uppercase">
                      <th className="p-3.5">University</th>
                      <th className="p-3.5">City</th>
                      <th className="p-3.5">Projects</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider-line font-body text-body-sm">
                    {universities.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3.5 font-title text-label-lg">{u.name}</td>
                        <td className="p-3.5">{u.city}</td>
                        <td className="p-3.5 tabular-nums">{u.project_count}</td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => deleteUniversity(u.id, u.name)}
                            className="rounded-full border border-error px-3 py-1 font-label text-label-sm text-error"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {tab === "reports" && (
            <>
              {reports.length === 0 ? (
                <EmptyState
                  title="No reports in queue"
                  description="All project reports have been reviewed."
                />
              ) : (
                <div className="overflow-x-auto border border-divider-line bg-pure-white">
                  <table className="w-full min-w-[640px] text-left border-collapse">
                    <thead>
                      <tr className="border-b border-on-surface bg-surface-container font-label text-label-sm uppercase">
                        <th className="p-3.5">Project</th>
                        <th className="p-3.5">Reason &amp; Details</th>
                        <th className="p-3.5">Reporter</th>
                        <th className="p-3.5">Date</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-divider-line font-body text-body-sm">
                      {reports.map((r) => (
                        <tr key={r.id}>
                          <td className="p-3.5 font-title text-label-lg">
                            <Link
                              href={`/projects/${r.project_id}`}
                              className="text-primary underline underline-offset-4"
                            >
                              {r.project_title}
                            </Link>
                          </td>
                          <td className="p-3.5">
                            <p className="font-semibold text-on-surface">{r.reason}</p>
                            {r.details && (
                              <p className="text-on-surface-variant mt-0.5">{r.details}</p>
                            )}
                          </td>
                          <td className="p-3.5">
                            <p>{r.reporter_name}</p>
                            <p className="text-on-surface-variant">{r.reporter_email}</p>
                          </td>
                          <td className="p-3.5 text-on-surface-variant">
                            {formatDate(r.created_at)}
                          </td>
                          <td className="p-3.5 font-label text-label-sm uppercase">{r.status}</td>
                          <td className="p-3.5 text-right">
                            <div className="inline-flex flex-wrap gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => handleReportAction(r.id, "resolved", false)}
                                className="rounded-full border border-on-surface px-3 py-1 font-label text-label-sm"
                              >
                                Resolve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReportAction(r.id, "dismissed", false)}
                                className="rounded-full border border-divider-line px-3 py-1 font-label text-label-sm"
                              >
                                Dismiss
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReportAction(r.id, "resolved", true)}
                                className="rounded-full bg-error px-3 py-1 text-on-error font-label text-label-sm"
                              >
                                Remove Project
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
