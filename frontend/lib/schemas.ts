import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  phone_number: z.string().min(7, "Enter a valid phone number").max(30),
  password: z.string().min(8, "Password must be at least 8 characters"),
  university_name: z.string().min(2, "Enter your university name").max(200),
  department_name: z.string().min(2, "Enter your department").max(200),
  degree_program: z.string().min(2, "Enter your degree program"),
  semester: z.coerce.number().int().min(1).max(8),
  section: z.string().max(20).optional().or(z.literal("")),
});

export const completeProfileSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  phone_number: z.string().min(7, "Enter a valid phone number").max(30),
  university_name: z.string().min(2, "Enter your university name").max(200),
  department_name: z.string().min(2, "Enter your department").max(200),
  degree_program: z.string().min(2, "Enter your degree program"),
  semester: z.coerce.number().int().min(1).max(8),
  section: z.string().max(20).optional().or(z.literal("")),
});

export const profileSettingsSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  phone_number: z.string().max(30).optional().or(z.literal("")),
  university_name: z.string().min(2, "Enter your university name").max(200),
  department_name: z.string().min(2, "Enter your department").max(200),
  degree_program: z.string().min(2, "Enter your degree program"),
  semester: z.coerce.number().int().min(1).max(8),
  section: z.string().max(20).optional().or(z.literal("")),
  bio: z.string().max(2000).optional().or(z.literal("")),
  skills: z.string().max(500).optional().or(z.literal("")),
  github_url: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  linkedin_url: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  portfolio_url: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  avatar_url: z.string().optional().or(z.literal("")),
});

export const projectFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  short_description: z
    .string()
    .min(10, "Short description must be at least 10 characters")
    .max(160, "Maximum 160 characters"),
  description: z.string().min(20, "Detailed description must be at least 20 characters"),
  problem_statement: z.string().optional().or(z.literal("")),
  objectives: z.string().optional().or(z.literal("")),
  challenges: z.string().optional().or(z.literal("")),
  learnings: z.string().optional().or(z.literal("")),
  status: z.enum(["idea", "in_progress", "completed"]),
  category: z.string().min(2, "Select a category").max(80),
  university_name: z.string().min(2, "Enter university name").max(200),
  department_name: z.string().min(2, "Enter department name").max(200),
  degree_program: z.string().min(2, "Enter degree program"),
  semester: z.coerce.number().int().min(1).max(8),
  section: z.string().max(20).optional().or(z.literal("")),
  github_url: z.string().url("Enter a valid GitHub URL").optional().or(z.literal("")),
  demo_video_url: z.string().url("Enter a valid YouTube URL").optional().or(z.literal("")),
});

export const projectUpdateSchema = z.object({
  title: z.string().min(2, "Update title is required").max(200),
  body: z.string().min(5, "Update details are required").max(5000),
  image_url: z.string().optional().or(z.literal("")),
});
