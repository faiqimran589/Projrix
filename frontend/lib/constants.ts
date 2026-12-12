export const APP_NAME = "PROJRIX.";
export const APP_NAME_BASE = "PROJRIX";
export const APP_TAGLINE = "Pakistan National Academic Project Archive";

export const PROJECT_CATEGORIES = [
  "Computer Science & IT",
  "Engineering",
  "Business & Management",
  "Medical & Healthcare",
  "Arts & Design",
  "Social Sciences",
  "Natural Sciences",
  "Other",
] as const;

export const PROJECT_STATUSES = [
  { value: "idea", label: "Idea Stage" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
] as const;

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const REPORT_REASONS = [
  "False or fabricated project claim",
  "Plagiarism / copied from another student",
  "Inappropriate or offensive content",
  "Spam or duplicate submission",
  "Other",
] as const;
