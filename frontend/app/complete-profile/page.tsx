"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch, University, UserMe } from "@/lib/api";
import { SEMESTERS } from "@/lib/constants";
import { completeProfileSchema } from "@/lib/schemas";
import { useAuth } from "@/lib/auth-context";
import { UniversityCombobox } from "@/components/UniversityCombobox";

type CompleteValues = z.infer<typeof completeProfileSchema>;

export default function CompleteProfilePage() {
  const { user, loading: authLoading, setUser } = useAuth();
  const router = useRouter();

  const [universities, setUniversities] = useState<University[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CompleteValues>({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: {
      semester: 6,
      university_name: "",
      department_name: "",
      phone_number: "",
    },
  });

  const uniNameValue = watch("university_name") || "";

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    } else if (!authLoading && user && user.profile_completed) {
      router.replace("/my-projects");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    apiFetch<University[]>("/meta/universities").then(setUniversities).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      reset({
        full_name: user.full_name,
        phone_number: user.phone_number || "",
        university_name: user.university?.name || "",
        department_name: user.department?.name || "",
        degree_program: user.degree_program || "",
        semester: user.semester || 6,
        section: user.section || "",
      });
    }
  }, [user, reset]);

  const onSubmit = async (values: CompleteValues) => {
    setErrorMsg(null);
    try {
      const updated = await apiFetch<UserMe>("/profiles/me", {
        method: "PUT",
        body: JSON.stringify(values),
      });
      setUser(updated);
      router.push("/my-projects");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save profile");
    }
  };

  if (authLoading || !user) {
    return (
      <main className="flex-1 max-w-[600px] mx-auto px-gutter-lg py-16">
        <div className="h-8 w-48 bg-surface-container animate-pulse" />
      </main>
    );
  }

  return (
    <main className="flex-1 py-10 px-gutter-lg md:px-page-margin flex items-center justify-center">
      <div className="relative w-full max-w-lg">
        <div
          className="hidden sm:block absolute inset-0 translate-x-3 translate-y-3 bg-primary-tint border border-primary/30 rounded-2xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative bg-pure-white border border-on-surface border-t-4 border-t-primary rounded-2xl p-8">
          <span className="font-label text-label-sm uppercase text-primary">
            ACADEMIC ONBOARDING
          </span>
          <h1 className="font-headline text-display-serif-md text-on-surface mt-1">
            Complete Your Profile
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Tell us your university, department, and semester so your projects are indexed accurately.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface">
                  Full Name *
                </span>
                <input
                  {...register("full_name")}
                  className="rounded border border-divider-line bg-surface px-3.5 py-2 font-body text-body-md"
                />
                {errors.full_name && (
                  <span className="text-body-sm text-error">{errors.full_name.message}</span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface">
                  Phone Number *
                </span>
                <input
                  {...register("phone_number")}
                  type="tel"
                  placeholder="+92 300 1234567"
                  className="rounded border border-divider-line bg-surface px-3.5 py-2 font-body text-body-md"
                />
                {errors.phone_number && (
                  <span className="text-body-sm text-error">{errors.phone_number.message}</span>
                )}
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm uppercase text-on-surface">
                University *
              </span>
              <UniversityCombobox
                value={uniNameValue}
                onChange={(val) => setValue("university_name", val, { shouldValidate: true })}
                universities={universities}
                className="rounded border border-divider-line bg-surface px-3.5 py-2 font-body text-body-md w-full focus:border-primary focus:outline-none"
              />
              {errors.university_name && (
                <span className="text-body-sm text-error">{errors.university_name.message}</span>
              )}
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm uppercase text-on-surface">
                Department *
              </span>
              <input
                {...register("department_name")}
                placeholder="e.g. Computer Science, Mechanical Engineering, Business"
                className="rounded border border-divider-line bg-surface px-3.5 py-2 font-body text-body-md"
              />
              {errors.department_name && (
                <span className="text-body-sm text-error">{errors.department_name.message}</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm uppercase text-on-surface">
                Degree Program *
              </span>
              <input
                {...register("degree_program")}
                placeholder="e.g. BS Computer Science, BBA, MBBS"
                className="rounded border border-divider-line bg-surface px-3.5 py-2 font-body text-body-md"
              />
              {errors.degree_program && (
                <span className="text-body-sm text-error">{errors.degree_program.message}</span>
              )}
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface">
                  Semester *
                </span>
                <select
                  {...register("semester")}
                  className="rounded border border-divider-line bg-surface px-3.5 py-2 font-body text-body-md"
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface">
                  Section
                </span>
                <input
                  {...register("section")}
                  placeholder="e.g. A"
                  className="rounded border border-divider-line bg-surface px-3.5 py-2 font-body text-body-md"
                />
              </label>
            </div>

            {errorMsg && <p className="font-body text-body-sm text-error">{errorMsg}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-full bg-primary px-7 py-3 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Continue to Workspace →"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
