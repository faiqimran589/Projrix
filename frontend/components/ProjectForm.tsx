"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, X } from "lucide-react";
import {
  apiFetch,
  ProjectDetail,
  Technology,
  University,
} from "@/lib/api";
import { PROJECT_CATEGORIES, PROJECT_STATUSES, SEMESTERS } from "@/lib/constants";
import { projectFormSchema } from "@/lib/schemas";
import { useAuth } from "@/lib/auth-context";
import { ImageUploader } from "@/components/ImageUploader";
import { TechChip } from "@/components/TechChip";
import { UniversityCombobox } from "@/components/UniversityCombobox";

type ProjectFormValues = z.infer<typeof projectFormSchema>;

interface ProjectFormProps {
  mode: "create" | "edit";
  initialProject?: ProjectDetail;
}

export function ProjectForm({ mode, initialProject }: ProjectFormProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [universities, setUniversities] = useState<University[]>([]);
  const [availableTechs, setAvailableTechs] = useState<Technology[]>([]);

  const [selectedTechs, setSelectedTechs] = useState<string[]>(
    initialProject?.technologies.map((t) => t.name) || []
  );
  const [newTech, setNewTech] = useState("");
  const [images, setImages] = useState<Array<{ url: string; caption?: string }>>(
    initialProject?.images.map((i) => ({ url: i.url, caption: i.caption || undefined })) || []
  );
  const [contributors, setContributors] = useState<Array<{ user_id: number | null; name: string; role: string }>>(
    initialProject?.contributors?.map((c) => ({ user_id: c.user_id ?? null, name: c.name, role: c.role || "" })) || []
  );

  useEffect(() => {
    if (initialProject?.contributors) {
      setContributors(
        initialProject.contributors.map((c) => ({
          user_id: c.user_id ?? null,
          name: c.name,
          role: c.role || "",
        }))
      );
    }
  }, [initialProject]);
  const [contribUserId, setContribUserId] = useState<number | null>(null);
  const [studentSuggestions, setStudentSuggestions] = useState<Array<{ id: number; full_name: string; university?: { name: string } | null }>>([]);
  const [contribName, setContribName] = useState("");
  const [contribRole, setContribRole] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: initialProject
      ? {
          title: initialProject.title,
          short_description: initialProject.short_description,
          description: initialProject.description,
          problem_statement: initialProject.problem_statement || "",
          objectives: initialProject.objectives || "",
          challenges: initialProject.challenges || "",
          learnings: initialProject.learnings || "",
          status: initialProject.status as "idea" | "in_progress" | "completed",
          category: initialProject.category,
          university_name: initialProject.university.name,
          department_name: initialProject.department.name,
          degree_program: initialProject.degree_program,
          semester: initialProject.semester,
          section: initialProject.section || "",
          github_url: initialProject.github_url || "",
          demo_video_url: initialProject.demo_video_url || "",
        }
      : {
          status: "in_progress",
          category: PROJECT_CATEGORIES[0],
          university_name: user?.university?.name || "",
          department_name: user?.department?.name || "",
          degree_program: user?.degree_program || "",
          semester: user?.semester || 6,
          section: user?.section || "",
        },
  });

  const uniNameValue = watch("university_name") || "";

  useEffect(() => {
    Promise.all([
      apiFetch<University[]>("/meta/universities"),
      apiFetch<Technology[]>("/meta/technologies"),
    ])
      .then(([unis, techs]) => {
        setUniversities(unis);
        setAvailableTechs(techs);
      })
      .catch(() => {});
  }, []);

  const toggleTech = (name: string) => {
    setSelectedTechs((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
  };

  const addCustomTech = () => {
    const t = newTech.trim();
    if (!t) return;
    if (!selectedTechs.some((x) => x.toLowerCase() === t.toLowerCase())) {
      setSelectedTechs((prev) => [...prev, t]);
    }
    setNewTech("");
  };

  const handleContribNameChange = async (val: string) => {
    setContribName(val);
    setContribUserId(null);
    if (val.trim().length < 2) {
      setStudentSuggestions([]);
      return;
    }
    try {
      const res = await apiFetch<Array<{ id: number; full_name: string; university?: { name: string } | null }>>(
        `/students?q=${encodeURIComponent(val.trim())}&limit=6`
      );
      setStudentSuggestions(res);
    } catch {
      setStudentSuggestions([]);
    }
  };

  const addContributor = () => {
    if (!contribName.trim()) return;
    setContributors((prev) => [
      ...prev,
      { user_id: contribUserId, name: contribName.trim(), role: contribRole.trim() },
    ]);
    setContribUserId(null);
    setContribName("");
    setContribRole("");
    setStudentSuggestions([]);
  };

  const onSubmit = async (values: ProjectFormValues) => {
    setSubmitError(null);
    try {
      if (mode === "create") {
        const created = await apiFetch<ProjectDetail>("/projects", {
          method: "POST",
          body: JSON.stringify({
            ...values,
            technologies: selectedTechs,
            images: images.map((img, i) => ({
              url: img.url,
              caption: img.caption || null,
              position: i,
            })),
            contributors: contributors.map((c) => ({
              user_id: c.user_id ?? null,
              name: c.name,
              role: c.role,
            })),
          }),
        });
        router.push(`/projects/${created.id}`);
      } else if (initialProject) {
        const updated = await apiFetch<ProjectDetail>(`/projects/${initialProject.id}`, {
          method: "PUT",
          body: JSON.stringify({
            ...values,
            technologies: selectedTechs,
            contributors: contributors.map((c) => ({
              user_id: c.user_id ?? null,
              name: c.name,
              role: c.role,
            })),
          }),
        });
        router.push(`/projects/${updated.id}`);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save project");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="divide-y divide-divider-line">
      {/* Section 01: Project Overview */}
      <div className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-4">
          <h2 className="font-headline text-headline-md text-on-surface">
            01 / Project Overview
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Title, abstract, problem statement, and technical explanation.
          </p>
        </div>

        <div className="md:col-span-8 flex flex-col gap-5">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Project Title *</span>
            <input
              {...register("title")}
              placeholder="e.g. Smart Attendance System"
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />
            {errors.title && (
              <span className="font-body text-body-sm text-error">{errors.title.message}</span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Short Description (max 160 chars) *
            </span>
            <input
              {...register("short_description")}
              maxLength={160}
              placeholder="One-sentence summary of what your project does"
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />
            {errors.short_description && (
              <span className="font-body text-body-sm text-error">
                {errors.short_description.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Problem Statement</span>
            <textarea
              {...register("problem_statement")}
              rows={3}
              placeholder="Describe the real-world or academic gap addressed..."
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Objectives</span>
            <textarea
              {...register("objectives")}
              rows={2}
              placeholder="Key engineering goals and targets..."
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Detailed Description *
            </span>
            <textarea
              {...register("description")}
              rows={5}
              placeholder="Architecture, methodology, and outcomes..."
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />
            {errors.description && (
              <span className="font-body text-body-sm text-error">
                {errors.description.message}
              </span>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Challenges</span>
              <textarea
                {...register("challenges")}
                rows={3}
                placeholder="Obstacles faced..."
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Key Learnings</span>
              <textarea
                {...register("learnings")}
                rows={3}
                placeholder="What your team learned..."
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Section 02: Academic Context */}
      <div className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-4">
          <h2 className="font-headline text-headline-md text-on-surface">
            02 / Academic Context
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            University, department, degree, semester, category, and technologies.
          </p>
        </div>

        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">University *</span>
            <UniversityCombobox
              value={uniNameValue}
              onChange={(val) => setValue("university_name", val, { shouldValidate: true })}
              universities={universities}
            />
            {errors.university_name && (
              <span className="font-body text-body-sm text-error">
                {errors.university_name.message}
              </span>
            )}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Department *</span>
            <input
              {...register("department_name")}
              placeholder="e.g. Computer Science, Business, Healthcare"
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />
            {errors.department_name && (
              <span className="font-body text-body-sm text-error">
                {errors.department_name.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Degree / Program *</span>
            <input
              {...register("degree_program")}
              placeholder="e.g. BS Computer Science"
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />
            {errors.degree_program && (
              <span className="font-body text-body-sm text-error">
                {errors.degree_program.message}
              </span>
            )}
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Semester *</span>
              <select
                {...register("semester")}
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Section</span>
              <input
                {...register("section")}
                placeholder="e.g. A"
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Category *</span>
            <select
              {...register("category")}
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Status *</span>
            <select
              {...register("status")}
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          {/* Technologies multi-select + add new */}
          <div className="sm:col-span-2 flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Technologies Used</span>
            <div className="flex flex-wrap gap-2">
              {availableTechs.map((t) => (
                <TechChip
                  key={t.id}
                  name={t.name}
                  active={selectedTechs.includes(t.name)}
                  onClick={() => toggleTech(t.name)}
                />
              ))}
              {selectedTechs
                .filter((name) => !availableTechs.some((t) => t.name === name))
                .map((custom) => (
                  <TechChip
                    key={custom}
                    name={custom}
                    active
                    onClick={() => toggleTech(custom)}
                  />
                ))}
            </div>
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomTech();
                  }
                }}
                placeholder="Add another technology..."
                className="flex-1 rounded border border-divider-line bg-pure-white px-3 py-2 font-body text-body-sm"
              />
              <button
                type="button"
                onClick={addCustomTech}
                className="inline-flex items-center gap-1 rounded-full border border-on-surface px-4 py-2 font-label text-label-md hover:bg-surface-container"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 03: Media, Links & Team */}
      <div className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-4">
          <h2 className="font-headline text-headline-md text-on-surface">03 / Media &amp; Team</h2>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Screenshots, GitHub repository, YouTube demo link, and contributors.
          </p>
        </div>

        <div className="md:col-span-8 flex flex-col gap-5">
          {mode === "create" && (
            <ImageUploader images={images} onChange={setImages} maxImages={5} />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">GitHub URL</span>
              <input
                {...register("github_url")}
                placeholder="https://github.com/..."
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              />
              {errors.github_url && (
                <span className="font-body text-body-sm text-error">
                  {errors.github_url.message}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Demo Video URL (YouTube)
              </span>
              <input
                {...register("demo_video_url")}
                placeholder="https://www.youtube.com/watch?v=..."
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              />
              {errors.demo_video_url && (
                <span className="font-body text-body-sm text-error">
                  {errors.demo_video_url.message}
                </span>
              )}
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">
              Team Contributors
            </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="relative">
                  <input
                    type="text"
                    value={contribName}
                    onChange={(e) => handleContribNameChange(e.target.value)}
                    placeholder="Search registered student or enter name"
                    className="w-full rounded border border-divider-line bg-pure-white px-3 py-2 font-body text-body-sm"
                  />
                  {studentSuggestions.length > 0 && (
                    <div className="absolute z-20 mt-1 w-full rounded border border-divider-line bg-pure-white shadow-md max-h-48 overflow-y-auto">
                      {studentSuggestions.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setContribUserId(s.id);
                            setContribName(s.full_name);
                            setStudentSuggestions([]);
                          }}
                          className="w-full px-3 py-2 text-left text-xs hover:bg-surface-container flex flex-col"
                        >
                          <span className="font-semibold text-on-surface">{s.full_name}</span>
                          {s.university?.name && (
                            <span className="text-on-surface-variant">{s.university.name}</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  value={contribRole}
                  onChange={(e) => setContribRole(e.target.value)}
                  placeholder="Role (optional, e.g. Team Lead)"
                  className="rounded border border-divider-line bg-pure-white px-3 py-2 font-body text-body-sm"
                />
                <button
                  type="button"
                  onClick={addContributor}
                  className="rounded-full border border-on-surface px-4 py-2 font-label text-label-md hover:bg-surface-container"
                >
                  + Add Contributor
                </button>
              </div>
              {contributors.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {contributors.map((c, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-2 border border-divider-line bg-surface-container px-3 py-1 font-body text-body-sm"
                    >
                      <span>
                        {c.name}
                        {c.role ? ` (${c.role})` : ""}
                      </span>
                      {c.user_id && (
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                          Linked
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setContributors((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove contributor"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
        </div>
      </div>

      {/* Submit */}
      <div className="pt-8 flex flex-wrap items-center justify-between gap-4">
        {submitError ? (
          <p role="alert" className="font-label text-label-md text-error">
            {submitError}
          </p>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-primary px-8 py-3.5 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : mode === "create"
            ? "Publish Project →"
            : "Save Changes →"}
        </button>
      </div>
    </form>
  );
}
