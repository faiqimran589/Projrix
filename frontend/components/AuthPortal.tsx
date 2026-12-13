"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import { Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch, PlatformStats, University, UserMe } from "@/lib/api";
import { SEMESTERS } from "@/lib/constants";
import { loginSchema, registerSchema } from "@/lib/schemas";
import { useAuth } from "@/lib/auth-context";
import { UniversityCombobox } from "@/components/UniversityCombobox";

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export function AuthPortal({ initialTab }: { initialTab: "login" | "register" }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [universities, setUniversities] = useState<University[]>([]);
  const [departments, setDepartments] = useState<Array<{ id: number; name: string }>>([]);
  const [loadingDepts, setLoadingDepts] = useState(false);
  const [degreePrograms, setDegreePrograms] = useState<Array<{ id: number; name: string; level: string }>>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      semester: 6,
      university_name: "",
      department_name: "",
      phone_number: "",
    },
  });

  const uniNameValue = registerForm.watch("university_name") || "";

  useEffect(() => {
    Promise.all([
      apiFetch<PlatformStats>("/stats"),
      apiFetch<University[]>("/meta/universities"),
    ])
      .then(([st, unis]) => {
        setStats(st);
        setUniversities(unis);
      })
      .catch(() => {});
  }, []);

  const selectedUniName = registerForm.watch("university_name");
  useEffect(() => {
    registerForm.setValue("department_name", "");
    const name = selectedUniName?.trim().toLowerCase() || "";
    const matched = universities.find((u) => u.name.trim().toLowerCase() === name);
    if (!matched) {
      setDepartments([]);
      return;
    }
    setLoadingDepts(true);
    apiFetch<Array<{ id: number; name: string }>>(`/meta/departments?university_id=${matched.id}`)
      .then((res) => setDepartments(res))
      .catch(() => setDepartments([]))
      .finally(() => setLoadingDepts(false));
  }, [selectedUniName, universities]);

  const selectedDeptName = registerForm.watch("department_name");
  useEffect(() => {
    registerForm.setValue("degree_program", "");
    const dName = selectedDeptName?.trim().toLowerCase() || "";
    const matchedDept = departments.find((d) => d.name.trim().toLowerCase() === dName);
    if (!matchedDept) {
      setDegreePrograms([]);
      return;
    }
    setLoadingPrograms(true);
    apiFetch<Array<{ id: number; name: string; level: string }>>(
      `/meta/degree-programs?department_id=${matchedDept.id}`
    )
      .then((res) => setDegreePrograms(res))
      .catch(() => setDegreePrograms([]))
      .finally(() => setLoadingPrograms(false));
  }, [selectedDeptName, departments]);

  const handlePostAuth = (me: UserMe) => {
    setUser(me);
    if (!me.profile_completed) {
      router.push("/complete-profile");
    } else if (me.role === "admin") {
      router.push("/portal-9x4k");
    } else {
      router.push("/my-projects");
    }
  };

  const onLogin = async (values: LoginValues) => {
    setAuthError(null);
    try {
      const me = await apiFetch<UserMe>("/auth/login", {
        method: "POST",
        body: JSON.stringify(values),
      });
      handlePostAuth(me);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    }
  };

  const onRegister = async (values: RegisterValues) => {
    setAuthError(null);
    try {
      const me = await apiFetch<UserMe>("/auth/register", {
        method: "POST",
        body: JSON.stringify(values),
      });
      handlePostAuth(me);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Registration failed");
    }
  };

  const onGoogleSuccess = async (credential?: string) => {
    if (!credential) {
      setAuthError("Google sign-in did not return a credential.");
      return;
    }
    setAuthError(null);
    try {
      const me = await apiFetch<UserMe>("/auth/google", {
        method: "POST",
        body: JSON.stringify({ id_token: credential }),
      });
      handlePostAuth(me);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Google sign-in failed");
    }
  };

  return (
    <main className="relative flex-1 px-gutter-lg md:px-10 py-4 md:py-6 flex items-center overflow-hidden min-h-[calc(100vh-5rem)] lg:h-[calc(100vh-5rem)]">
      {/* Sweeping Light-Rose Architectural Wave */}
      <div
        className="hidden lg:block absolute inset-y-0 right-0 w-[50%] pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 600 1024" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="authWaveGrad" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FFECEE" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#E8B4BF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFECEE" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="authRoseArch" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F7D6DC" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#E5A9B5" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <path d="M 240 0 L 600 0 L 600 1024 L 60 1024 C -20 680 65 280 240 0 Z" fill="url(#authWaveGrad)" />
          <path d="M 210 760 A 220 220 0 0 1 600 580 L 600 1024 L 210 1024 Z" fill="url(#authRoseArch)" />
          <circle cx="410" cy="390" r="170" fill="none" stroke="#9D3E53" strokeWidth="0.9" opacity="0.22" />
          <circle cx="450" cy="450" r="95" fill="none" stroke="#741F35" strokeWidth="0.75" opacity="0.16" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Editorial Typography */}
        <section className="lg:col-span-6 flex flex-col gap-3.5">
          <div className="inline-flex items-center gap-2.5 self-start bg-primary-tint border border-primary/20 px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
            <span className="font-label text-label-sm uppercase text-primary">ACADEMIC PORTAL</span>
          </div>

          <h1 className="font-title text-display-hero-mobile md:text-[64px] md:leading-[64px] uppercase text-on-surface tracking-tight">
            {tab === "login" ? (
              <>
                WELCOME
                <br />
                BACK<span className="text-primary">.</span>
              </>
            ) : (
              <>
                CREATE
                <br />
                ACCOUNT<span className="text-primary">.</span>
              </>
            )}
          </h1>

          <p className="font-headline italic text-headline-md md:text-[30px] md:leading-[36px] text-on-surface text-balance">
            Share what you&apos;re building across Pakistan&apos;s campuses.
          </p>

          <p className="font-body text-body-md text-on-surface-variant max-w-md text-pretty">
            Sign in with any email address or Google account to publish projects, credit teammates, and manage your academic portfolio.
          </p>

          <div className="pt-3 mt-1 border-t border-divider-line flex flex-wrap items-center gap-8">
            <div>
              <span className="font-headline text-headline-lg text-primary block leading-none tabular-nums">
                {stats ? stats.total_universities : "—"}
              </span>
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Universities
              </span>
            </div>
            <div className="h-8 w-px bg-divider-line" aria-hidden="true" />
            <div>
              <span className="font-headline text-headline-lg text-on-surface block leading-none tabular-nums">
                {stats ? stats.total_projects : "—"}
              </span>
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Student Projects
              </span>
            </div>
          </div>
        </section>

        {/* Right Editorial Form Card with Smooth Rounded Corners */}
        <section className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-md">
            <div
              className="hidden sm:block absolute inset-0 translate-x-3 translate-y-3 bg-primary-tint border border-primary/30 rounded-2xl pointer-events-none"
              aria-hidden="true"
            />
            <div className="relative bg-pure-white border border-on-surface border-t-4 border-t-primary rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-primary-tint/45 border-b border-divider-line px-6 py-3.5 flex items-center justify-between gap-3">
                <div className="flex flex-col">
                  <span className="font-headline text-title-lg text-on-surface leading-snug">
                    Student &amp; Researcher Access
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Access your academic project portfolio
                  </span>
                </div>
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-pure-white border border-primary/25 text-primary shrink-0"
                  aria-hidden="true"
                >
                  <ShieldCheck className="w-5 h-5" />
                </span>
              </div>

              <div className="p-6">
                {/* Switcher */}
                <div className="grid grid-cols-2 rounded-full border border-divider-line bg-primary-tint/50 p-1 mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTab("login");
                      setAuthError(null);
                    }}
                    className={`py-1.5 rounded-full font-label text-label-md transition-colors ${
                      tab === "login"
                        ? "text-on-primary bg-primary"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab("register");
                      setAuthError(null);
                    }}
                    className={`py-1.5 rounded-full font-label text-label-md transition-colors ${
                      tab === "register"
                        ? "text-on-primary bg-primary"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="mb-4 p-3 rounded border border-primary bg-primary-tint text-on-surface font-body text-body-sm"
                  >
                    {authError}
                  </div>
                )}

                {tab === "login" ? (
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="flex flex-col gap-3.5">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-on-surface">
                        Email Address
                      </span>
                      <div className="relative flex items-center">
                        <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none" />
                        <input
                          {...loginForm.register("email")}
                          type="email"
                          placeholder="name@example.com"
                          className="w-full rounded border border-divider-line bg-surface pl-10 pr-3.5 py-2 font-body text-body-md text-on-surface focus:border-on-surface focus:bg-pure-white focus:outline-none"
                        />
                      </div>
                      {loginForm.formState.errors.email && (
                        <span className="text-body-sm text-error">
                          {loginForm.formState.errors.email.message}
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-on-surface">
                        Password
                      </span>
                      <div className="relative flex items-center">
                        <Lock className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none" />
                        <input
                          {...loginForm.register("password")}
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter your password"
                          className="w-full rounded border border-divider-line bg-surface pl-10 pr-10 py-2 font-body text-body-md text-on-surface focus:border-on-surface focus:bg-pure-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-3 text-on-surface-variant hover:text-on-surface"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {loginForm.formState.errors.password && (
                        <span className="text-body-sm text-error">
                          {loginForm.formState.errors.password.message}
                        </span>
                      )}
                    </label>

                    <button
                      type="submit"
                      disabled={loginForm.formState.isSubmitting}
                      className="w-full rounded-full bg-primary px-7 py-2.5 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors mt-1 disabled:opacity-50"
                    >
                      {loginForm.formState.isSubmitting ? "Signing in..." : "Log In →"}
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={registerForm.handleSubmit(onRegister)}
                    className="flex flex-col gap-2.5 max-h-[54vh] overflow-y-auto pr-1"
                  >
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-on-surface">
                        Full Name *
                      </span>
                      <div className="relative flex items-center">
                        <User className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none" />
                        <input
                          {...registerForm.register("full_name")}
                          placeholder="Hamza Siddiqui"
                          className="w-full rounded border border-divider-line bg-surface pl-10 pr-3 py-1.5 font-body text-body-sm"
                        />
                      </div>
                      {registerForm.formState.errors.full_name && (
                        <span className="text-body-sm text-error">
                          {registerForm.formState.errors.full_name.message}
                        </span>
                      )}
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm uppercase text-on-surface">
                          Email Address *
                        </span>
                        <div className="relative flex items-center">
                          <Mail className="w-4 h-4 text-on-surface-variant absolute left-2.5 pointer-events-none" />
                          <input
                            {...registerForm.register("email")}
                            type="email"
                            placeholder="you@example.com"
                            className="w-full rounded border border-divider-line bg-surface pl-8 pr-2.5 py-1.5 font-body text-body-sm"
                          />
                        </div>
                        {registerForm.formState.errors.email && (
                          <span className="text-body-sm text-error">
                            {registerForm.formState.errors.email.message}
                          </span>
                        )}
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm uppercase text-on-surface">
                          Phone Number *
                        </span>
                        <div className="relative flex items-center">
                          <Phone className="w-4 h-4 text-on-surface-variant absolute left-2.5 pointer-events-none" />
                          <input
                            {...registerForm.register("phone_number")}
                            type="tel"
                            placeholder="+92 300 1234567"
                            className="w-full rounded border border-divider-line bg-surface pl-8 pr-2.5 py-1.5 font-body text-body-sm"
                          />
                        </div>
                        {registerForm.formState.errors.phone_number && (
                          <span className="text-body-sm text-error">
                            {registerForm.formState.errors.phone_number.message}
                          </span>
                        )}
                      </label>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-on-surface">
                        Password (min 8 chars) *
                      </span>
                      <input
                        {...registerForm.register("password")}
                        type="password"
                        placeholder="Create a strong password"
                        className="w-full rounded border border-divider-line bg-surface px-3 py-1.5 font-body text-body-sm"
                      />
                      {registerForm.formState.errors.password && (
                        <span className="text-body-sm text-error">
                          {registerForm.formState.errors.password.message}
                        </span>
                      )}
                    </label>

                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-on-surface">
                        University Name *
                      </span>
                      <UniversityCombobox
                        value={uniNameValue}
                        onChange={(val) =>
                          registerForm.setValue("university_name", val, { shouldValidate: true })
                        }
                        universities={universities}
                        placeholder="Type your university (e.g. NUST, LUMS...)"
                        className="w-full rounded border border-divider-line bg-surface px-3 py-1.5 font-body text-body-sm focus:border-primary focus:outline-none"
                      />
                      {registerForm.formState.errors.university_name && (
                        <span className="text-body-sm text-error">
                          {registerForm.formState.errors.university_name.message}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm uppercase text-on-surface">
                          Department *
                        </span>
                        <select
                          {...registerForm.register("department_name")}
                          disabled={loadingDepts || departments.length === 0}
                          className="rounded border border-divider-line bg-surface px-2.5 py-1.5 font-body text-body-sm disabled:opacity-60"
                        >
                          <option value="">
                            {loadingDepts
                              ? "Loading departments..."
                              : departments.length === 0
                              ? "No departments available yet"
                              : "Select department..."}
                          </option>
                          {departments.map((dept) => (
                            <option key={dept.id} value={dept.name}>
                              {dept.name}
                            </option>
                          ))}
                        </select>
                        {(() => {
                          const uniName = registerForm.watch("university_name")?.trim().toLowerCase() || "";
                          const matchedUni = universities.find((u) => u.name.trim().toLowerCase() === uniName);
                          if (!matchedUni) return null;
                          if (loadingDepts) {
                            return (
                              <span className="font-label text-[10px] text-on-surface-variant mt-1">
                                Loading departments...
                              </span>
                            );
                          }
                          if (departments.length === 0) {
                            return (
                              <span className="font-label text-[10px] text-on-surface-variant mt-1">
                                No departments available yet.
                              </span>
                            );
                          }
                          return (
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="font-label text-[10px] uppercase text-on-surface-variant">
                                Suggestions:
                              </span>
                              {departments.map((dept) => (
                                <button
                                  key={dept.id}
                                  type="button"
                                  onClick={() =>
                                    registerForm.setValue("department_name", dept.name, {
                                      shouldValidate: true,
                                    })
                                  }
                                  className="rounded-full border border-divider-line bg-surface-container px-2.5 py-0.5 font-label text-label-sm text-on-surface hover:border-primary hover:text-primary transition-colors"
                                >
                                  {dept.name}
                                </button>
                              ))}
                            </div>
                          );
                        })()}
                        {registerForm.formState.errors.department_name && (
                          <span className="text-body-sm text-error">
                            {registerForm.formState.errors.department_name.message}
                          </span>
                        )}
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm uppercase text-on-surface">
                          Degree *
                        </span>
                        <select
                          {...registerForm.register("degree_program")}
                          disabled={loadingPrograms || degreePrograms.length === 0}
                          className="rounded border border-divider-line bg-surface px-2.5 py-1.5 font-body text-body-sm disabled:opacity-60"
                        >
                          <option value="">
                            {loadingPrograms
                              ? "Loading degrees..."
                              : degreePrograms.length === 0
                              ? "No degree programs available yet"
                              : "Select degree program..."}
                          </option>
                          {degreePrograms.map((p) => (
                            <option key={p.id} value={p.name}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm uppercase text-on-surface">
                          Semester *
                        </span>
                        <select
                          {...registerForm.register("semester")}
                          className="rounded border border-divider-line bg-surface px-2.5 py-1.5 font-body text-body-sm"
                        >
                          {SEMESTERS.map((s) => (
                            <option key={s} value={s}>
                              Semester {s}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm uppercase text-on-surface">
                          Section
                        </span>
                        <input
                          {...registerForm.register("section")}
                          placeholder="Optional (e.g. A)"
                          className="rounded border border-divider-line bg-surface px-2.5 py-1.5 font-body text-body-sm"
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={registerForm.formState.isSubmitting}
                      className="w-full rounded-full bg-primary px-7 py-2.5 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors mt-1 disabled:opacity-50"
                    >
                      {registerForm.formState.isSubmitting
                        ? "Creating account..."
                        : "Create Account →"}
                    </button>
                  </form>
                )}

                <div className="relative flex items-center py-3">
                  <span className="flex-1 h-px bg-divider-line" aria-hidden="true" />
                  <span className="px-3 font-label text-label-sm uppercase text-on-surface-variant">
                    OR
                  </span>
                  <span className="flex-1 h-px bg-divider-line" aria-hidden="true" />
                </div>

                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={(res) => onGoogleSuccess(res.credential)}
                    onError={() => setAuthError("Google sign-in failed")}
                    shape="pill"
                    text="continue_with"
                    width="340"
                  />
                </div>

                <p className="mt-3 text-center font-body text-body-sm text-on-surface-variant">
                  <Link href="/discover" className="underline underline-offset-4 hover:text-primary">
                    Explore projects without an account →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
