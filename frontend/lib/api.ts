export interface UniversityMini {
  id: number;
  name: string;
  city: string;
}

export interface DepartmentMini {
  id: number;
  name: string;
  university_id?: number;
  campus_id?: number | null;
}

export interface University extends UniversityMini {
  email_domain?: string | null;
  project_count: number;
  student_count: number;
  department_count: number;
}

export interface UniversityCampus {
  id: number;
  name: string;
  short_description?: string | null;
  detailed_description?: string | null;
  address?: string | null;
  city: string;
  province?: string | null;
  contact_number?: string | null;
  status: string;
  is_primary?: boolean;
}

export interface UniversityFaculty {
  id: number;
  name: string;
  description?: string | null;
  campus_id?: number | null;
}

export interface UniversityProgram {
  id: number;
  name: string;
  level: string;
  campus_id?: number | null;
  department_id: number;
}

export interface UniversityDetail extends University {
  short_description?: string | null;
  full_description?: string | null;
  website?: string | null;
  contact_email?: string | null;
  contact_number?: string | null;
  main_address?: string | null;
  province?: string | null;
  country?: string | null;
  university_type?: string | null;
  established_year?: number | null;
  status?: string | null;
  campuses?: UniversityCampus[];
  faculties?: UniversityFaculty[];
  departments: (DepartmentMini & { discipline?: string | null; faculty_id?: number | null; campus_id?: number | null })[];
  degree_programs?: UniversityProgram[];
}

export interface UserMe {
  id: number;
  email: string;
  auth_provider: string;
  full_name: string;
  phone_number?: string | null;
  avatar_url?: string | null;
  university_id?: number | null;
  department_id?: number | null;
  university?: UniversityMini | null;
  department?: DepartmentMini | null;
  degree_program?: string | null;
  semester?: number | null;
  section?: string | null;
  bio?: string | null;
  skills?: string | null;
  github_url?: string | null;
  linkedin_url?: string | null;
  portfolio_url?: string | null;
  is_university_email_verified: boolean;
  profile_view_count?: number;
  role: "student" | "admin";
  profile_completed: boolean;
  created_at: string;
}

export interface PublicStudentSummary {
  id: number;
  full_name: string;
  avatar_url?: string | null;
  university?: UniversityMini | null;
  department?: DepartmentMini | null;
  degree_program?: string | null;
  semester?: number | null;
  section?: string | null;
  bio?: string | null;
  skills?: string | null;
  is_university_email_verified: boolean;
  profile_view_count?: number;
}

export interface PublicStudentDetail extends PublicStudentSummary {
  bio?: string | null;
  skills?: string | null;
  github_url?: string | null;
  linkedin_url?: string | null;
  portfolio_url?: string | null;
  created_at: string;
  projects: Array<{
    id: number;
    title: string;
    short_description: string;
    status: string;
    category: string;
    semester: number;
    university_name: string;
    department_name: string;
    view_count: number;
  }>;
}

export interface Technology {
  id: number;
  name: string;
}

export interface ProjectImage {
  id: number;
  project_id: number;
  url: string;
  caption?: string | null;
  position: number;
}

export interface ProjectContributor {
  id: number;
  project_id: number;
  user_id?: number | null;
  name: string;
  role: string;
}

export interface ProjectUpdateItem {
  id: number;
  project_id: number;
  title: string;
  body: string;
  image_url?: string | null;
  created_at: string;
}

export interface ProjectListItem {
  id: number;
  owner_id: number;
  title: string;
  short_description: string;
  status: string;
  category: string;
  degree_program: string;
  semester: number;
  section?: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
  university: UniversityMini;
  department: DepartmentMini;
  owner: PublicStudentSummary;
  technologies: Technology[];
  images: ProjectImage[];
  contributors: ProjectContributor[];
}

export interface ProjectDetail extends ProjectListItem {
  description: string;
  problem_statement?: string | null;
  objectives?: string | null;
  challenges?: string | null;
  learnings?: string | null;
  github_url?: string | null;
  demo_video_url?: string | null;
  updates: ProjectUpdateItem[];
  is_bookmarked: boolean;
}

export interface PaginatedProjects {
  items: ProjectListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PlatformStats {
  total_projects: number;
  total_universities: number;
  total_departments: number;
  total_students: number;
  completed_projects: number;
  in_progress_projects: number;
  idea_projects: number;
}

export interface ReportItem {
  id: number;
  project_id: number;
  project_title: string;
  reporter_id: number;
  reporter_name: string;
  reporter_email: string;
  reason: string;
  details?: string | null;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  if (res.status === 204) {
    return undefined as T;
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const detail =
      data && typeof data.detail === "string"
        ? data.detail
        : `Request failed with status ${res.status}`;
    throw new ApiError(detail, res.status);
  }

  return data as T;
}
