"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch, University, UserMe } from "@/lib/api";
import { SEMESTERS } from "@/lib/constants";
import { profileSettingsSchema } from "@/lib/schemas";
import { useAuth } from "@/lib/auth-context";
import { ImageUploader } from "@/components/ImageUploader";
import { UniversityCombobox } from "@/components/UniversityCombobox";

type ProfileValues = z.infer<typeof profileSettingsSchema>;

export default function ProfileSettingsPage() {
  const { user, loading: authLoading, setUser } = useAuth();
  const router = useRouter();

  const [universities, setUniversities] = useState<University[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: {
      university_name: "",
      department_name: "",
    },
  });

  const uniNameValue = watch("university_name") || "";

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    apiFetch<University[]>("/meta/universities").then(setUniversities).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setAvatarUrl(user.avatar_url || "");
      reset({
        full_name: user.full_name,
        phone_number: user.phone_number || "",
        university_name: user.university?.name || "",
        department_name: user.department?.name || "",
        degree_program: user.degree_program || "",
        semester: user.semester || 6,
        section: user.section || "",
        bio: user.bio || "",
        skills: user.skills || "",
        github_url: user.github_url || "",
        linkedin_url: user.linkedin_url || "",
        portfolio_url: user.portfolio_url || "",
        avatar_url: user.avatar_url || "",
      });
    }
  }, [user, reset]);

  const onSubmit = async (values: ProfileValues) => {
    setSavedMsg(null);
    setErrorMsg(null);
    try {
      const updated = await apiFetch<UserMe>("/profiles/me", {
        method: "PUT",
        body: JSON.stringify({
          ...values,
          avatar_url: avatarUrl || null,
        }),
      });
      setUser(updated);
      setSavedMsg("Profile updated successfully.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Update failed");
    }
  };

  if (authLoading || !user) {
    return (
      <main className="flex-1 max-w-[800px] mx-auto px-gutter-lg md:px-page-margin py-12">
        <div className="h-8 w-48 bg-surface-container animate-pulse" />
      </main>
    );
  }

  return (
    <main className="flex-1 py-10 md:py-14">
      <div className="max-w-[860px] mx-auto px-gutter-lg md:px-page-margin">
        <div className="pb-6 border-b border-divider-line flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-label text-label-sm uppercase text-primary">
              ACCOUNT SETTINGS
            </span>
            <h1 className="font-headline text-display-serif-md md:text-display-serif-lg text-on-surface mt-1">
              Edit Student Profile
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6 pt-8">
          <ImageUploader
            label="Profile Avatar (Optional)"
            maxImages={1}
            images={avatarUrl ? [{ url: avatarUrl }] : []}
            onChange={(imgs) => setAvatarUrl(imgs[0]?.url || "")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Full Name *</span>
              <input
                {...register("full_name")}
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
              />
              {errors.full_name && (
                <span className="text-body-sm text-error">{errors.full_name.message}</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Phone Number (Private)
              </span>
              <input
                {...register("phone_number")}
                type="tel"
                placeholder="+92 300 1234567"
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">University *</span>
              <UniversityCombobox
                value={uniNameValue}
                onChange={(val) => setValue("university_name", val, { shouldValidate: true })}
                universities={universities}
              />
              {errors.university_name && (
                <span className="text-body-sm text-error">{errors.university_name.message}</span>
              )}
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Department *</span>
              <input
                {...register("department_name")}
                placeholder="e.g. Computer Science"
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
              />
              {errors.department_name && (
                <span className="text-body-sm text-error">{errors.department_name.message}</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Degree Program *</span>
              <input
                {...register("degree_program")}
                placeholder="BS Computer Science"
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Semester *</span>
                <select
                  {...register("semester")}
                  className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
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
                  placeholder="A"
                  className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
                />
              </label>
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Biography</span>
            <textarea
              {...register("bio")}
              rows={3}
              placeholder="Tell peers about your academic interests and builds..."
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Skills / Areas of Focus (comma-separated)
            </span>
            <input
              {...register("skills")}
              placeholder="Research, Data Analysis, Financial Modeling, Python..."
              className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">GitHub URL</span>
              <input
                {...register("github_url")}
                placeholder="https://github.com/..."
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">LinkedIn URL</span>
              <input
                {...register("linkedin_url")}
                placeholder="https://linkedin.com/in/..."
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Portfolio URL</span>
              <input
                {...register("portfolio_url")}
                placeholder="https://..."
                className="rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md"
              />
            </label>
          </div>

          {savedMsg && <p className="font-label text-label-md text-success">{savedMsg}</p>}
          {errorMsg && <p className="font-label text-label-md text-error">{errorMsg}</p>}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-primary px-7 py-3 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Profile →"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
