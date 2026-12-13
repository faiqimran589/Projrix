"use client";

import React, { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export interface AdminUniversityFull {
  id: number;
  name: string;
  city: string;
  province?: string | null;
  country?: string | null;
  university_type?: string | null;
  established_year?: number | null;
  status?: string | null;
  short_description?: string | null;
  full_description?: string | null;
  website?: string | null;
  contact_email?: string | null;
  contact_number?: string | null;
  main_address?: string | null;
  campus_count?: number;
  department_count?: number;
  project_count: number;
  student_count?: number;
}

interface CampusItem {
  id: number;
  university_id: number;
  name: string;
  short_description?: string | null;
  detailed_description?: string | null;
  address?: string | null;
  city: string;
  province?: string | null;
  contact_number?: string | null;
  status: string;
}

interface FacultyItem {
  id: number;
  university_id: number;
  campus_id?: number | null;
  name: string;
  description?: string | null;
}

interface DepartmentItem {
  id: number;
  university_id: number;
  campus_id?: number | null;
  faculty_id?: number | null;
  name: string;
  discipline?: string | null;
}

interface ProgramItem {
  id: number;
  university_id: number;
  campus_id?: number | null;
  department_id: number;
  name: string;
  level: string;
}

type DetailTab = "overview" | "campuses" | "faculties" | "departments" | "programs";

interface Props {
  universities: AdminUniversityFull[];
  onRefresh: () => Promise<void> | void;
  onError: (msg: string) => void;
}

const emptyUniForm = {
  name: "",
  short_description: "",
  full_description: "",
  website: "",
  contact_email: "",
  contact_number: "",
  university_type: "Public",
  established_year: "",
  status: "active",
  country: "Pakistan",
  province: "",
  city: "",
  main_address: "",
};

const emptyCampusForm = {
  name: "",
  short_description: "",
  detailed_description: "",
  address: "",
  city: "",
  province: "",
  contact_number: "",
  status: "active",
};

export default function UniversityManagementPanel({ universities, onRefresh, onError }: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [uniForm, setUniForm] = useState(emptyUniForm);
  const [savingUni, setSavingUni] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const [selectedUni, setSelectedUni] = useState<AdminUniversityFull | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>("overview");
  const [editUniForm, setEditUniForm] = useState(emptyUniForm);

  const [campuses, setCampuses] = useState<CampusItem[]>([]);
  const [faculties, setFaculties] = useState<FacultyItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Campus form state
  const [campusForm, setCampusForm] = useState(emptyCampusForm);
  const [editingCampusId, setEditingCampusId] = useState<number | null>(null);

  // Faculty form state
  const [facultyForm, setFacultyForm] = useState({ name: "", description: "", campus_id: "" });
  const [editingFacultyId, setEditingFacultyId] = useState<number | null>(null);

  // Department & Discipline form state
  const [deptForm, setDeptForm] = useState({ name: "", discipline: "", campus_id: "", faculty_id: "" });
  const [editingDeptId, setEditingDeptId] = useState<number | null>(null);

  // Program form state
  const [progForm, setProgForm] = useState({ name: "", level: "BS", campus_id: "", department_id: "" });
  const [editingProgId, setEditingProgId] = useState<number | null>(null);

  const loadUniversityDetails = async (uni: AdminUniversityFull) => {
    setLoadingDetails(true);
    try {
      const [c, f, d, p] = await Promise.all([
        apiFetch<CampusItem[]>(`/admin/campuses?university_id=${uni.id}`),
        apiFetch<FacultyItem[]>(`/admin/faculties?university_id=${uni.id}`),
        apiFetch<DepartmentItem[]>(`/admin/departments?university_id=${uni.id}`),
        apiFetch<ProgramItem[]>(`/admin/degree-programs?university_id=${uni.id}`),
      ]);
      setCampuses(c);
      setFaculties(f);
      setDepartments(d);
      setPrograms(p);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to load university hierarchy");
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    if (selectedUni) {
      setEditUniForm({
        name: selectedUni.name || "",
        short_description: selectedUni.short_description || "",
        full_description: selectedUni.full_description || "",
        website: selectedUni.website || "",
        contact_email: selectedUni.contact_email || "",
        contact_number: selectedUni.contact_number || "",
        university_type: selectedUni.university_type || "Public",
        established_year: selectedUni.established_year ? String(selectedUni.established_year) : "",
        status: selectedUni.status || "active",
        country: selectedUni.country || "Pakistan",
        province: selectedUni.province || "",
        city: selectedUni.city || "",
        main_address: selectedUni.main_address || "",
      });
      loadUniversityDetails(selectedUni);
    }
  }, [selectedUni?.id]);

  const handleCreateUniversity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uniForm.name.trim() || !uniForm.city.trim()) return;
    setSavingUni(true);
    try {
      await apiFetch("/admin/universities/full", {
        method: "POST",
        body: JSON.stringify({
          ...uniForm,
          established_year: uniForm.established_year ? Number(uniForm.established_year) : null,
        }),
      });
      setUniForm(emptyUniForm);
      setShowAddModal(false);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to create university");
    } finally {
      setSavingUni(false);
    }
  };

  const handleUpdateUniversity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUni) return;
    setSavingUni(true);
    setSaveSuccess(null);
    try {
      const updated = await apiFetch<AdminUniversityFull>(`/admin/universities/${selectedUni.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...editUniForm,
          established_year: editUniForm.established_year ? Number(editUniForm.established_year) : null,
        }),
      });
      setSelectedUni({ ...selectedUni, ...updated });
      await loadUniversityDetails(selectedUni);
      await onRefresh();
      setSaveSuccess("University changes saved to database.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update university");
    } finally {
      setSavingUni(false);
    }
  };

  const handleDeleteUniversity = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}" and all its campuses, faculties, departments, and programs?`)) return;
    try {
      await apiFetch(`/admin/universities/${id}`, { method: "DELETE" });
      if (selectedUni?.id === id) setSelectedUni(null);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete university");
    }
  };

  const handleSaveCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUni || !campusForm.name.trim() || !campusForm.city.trim()) return;
    try {
      if (editingCampusId) {
        await apiFetch(`/admin/campuses/${editingCampusId}`, {
          method: "PATCH",
          body: JSON.stringify(campusForm),
        });
      } else {
        await apiFetch("/admin/campuses", {
          method: "POST",
          body: JSON.stringify({ ...campusForm, university_id: selectedUni.id }),
        });
      }
      setCampusForm(emptyCampusForm);
      setEditingCampusId(null);
      await loadUniversityDetails(selectedUni);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save campus");
    }
  };

  const handleDeleteCampus = async (id: number, name: string) => {
    if (!selectedUni || !confirm(`Delete campus "${name}"?`)) return;
    try {
      await apiFetch(`/admin/campuses/${id}`, { method: "DELETE" });
      await loadUniversityDetails(selectedUni);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete campus");
    }
  };

  const handleSaveFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUni || !facultyForm.name.trim()) return;
    try {
      const payload = {
        name: facultyForm.name,
        description: facultyForm.description || null,
        campus_id: facultyForm.campus_id ? Number(facultyForm.campus_id) : null,
        university_id: selectedUni.id,
      };
      if (editingFacultyId) {
        await apiFetch(`/admin/faculties/${editingFacultyId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/admin/faculties", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setFacultyForm({ name: "", description: "", campus_id: "" });
      setEditingFacultyId(null);
      await loadUniversityDetails(selectedUni);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save faculty");
    }
  };

  const handleDeleteFaculty = async (id: number, name: string) => {
    if (!selectedUni || !confirm(`Delete faculty "${name}"?`)) return;
    try {
      await apiFetch(`/admin/faculties/${id}`, { method: "DELETE" });
      await loadUniversityDetails(selectedUni);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete faculty");
    }
  };

  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUni || !deptForm.name.trim()) return;
    try {
      const payload = {
        name: deptForm.name,
        discipline: deptForm.discipline || null,
        campus_id: deptForm.campus_id ? Number(deptForm.campus_id) : null,
        faculty_id: deptForm.faculty_id ? Number(deptForm.faculty_id) : null,
        university_id: selectedUni.id,
      };
      if (editingDeptId) {
        await apiFetch(`/admin/departments/${editingDeptId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/admin/departments", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setDeptForm({ name: "", discipline: "", campus_id: "", faculty_id: "" });
      setEditingDeptId(null);
      await loadUniversityDetails(selectedUni);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save department");
    }
  };

  const handleDeleteDepartment = async (id: number, name: string) => {
    if (!selectedUni || !confirm(`Delete department "${name}"?`)) return;
    try {
      await apiFetch(`/admin/departments/${id}`, { method: "DELETE" });
      await loadUniversityDetails(selectedUni);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete department");
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUni || !progForm.name.trim() || !progForm.department_id) return;
    try {
      const payload = {
        name: progForm.name,
        level: progForm.level || "BS",
        campus_id: progForm.campus_id ? Number(progForm.campus_id) : null,
        department_id: Number(progForm.department_id),
        university_id: selectedUni.id,
      };
      if (editingProgId) {
        await apiFetch(`/admin/degree-programs/${editingProgId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/admin/degree-programs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setProgForm({ name: "", level: "BS", campus_id: "", department_id: "" });
      setEditingProgId(null);
      await loadUniversityDetails(selectedUni);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save program");
    }
  };

  const handleDeleteProgram = async (id: number, name: string) => {
    if (!selectedUni || !confirm(`Delete degree program "${name}"?`)) return;
    try {
      await apiFetch(`/admin/degree-programs/${id}`, { method: "DELETE" });
      await loadUniversityDetails(selectedUni);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete degree program");
    }
  };

  if (selectedUni) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => setSelectedUni(null)}
              className="text-xs font-semibold text-[#741F35] hover:underline"
            >
              &larr; Back to Universities
            </button>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#171717]">{selectedUni.name}</h2>
            <p className="text-xs text-[#171717]/65">
              {selectedUni.city}{selectedUni.province ? `, ${selectedUni.province}` : ""} &middot;{" "}
              {selectedUni.university_type || "Public"} &middot; Status:{" "}
              <span className="font-semibold uppercase">{selectedUni.status || "active"}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleDeleteUniversity(selectedUni.id, selectedUni.name)}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            Delete University
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[#E9E0D5] pb-2">
          {(
            [
              ["overview", "Overview"],
              ["campuses", `Campuses (${campuses.length})`],
              ["faculties", `Faculties (${faculties.length})`],
              ["departments", `Departments & Disciplines (${departments.length})`],
              ["programs", `Programs (${programs.length})`],
            ] as [DetailTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setDetailTab(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                detailTab === key
                  ? "bg-[#741F35] text-white"
                  : "bg-[#F5F1E9] text-[#171717]/65 hover:text-[#171717]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loadingDetails && <p className="text-xs text-[#171717]/65">Loading university hierarchy...</p>}

        {detailTab === "overview" && (
          <form onSubmit={handleUpdateUniversity} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm space-y-5 p-6">
            <h3 className="text-sm font-bold text-[#171717]">University Profile &amp; Location</h3>
            {saveSuccess && (
              <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                {saveSuccess}
              </div>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={editUniForm.name}
                onChange={(e) => setEditUniForm({ ...editUniForm, name: e.target.value })}
                placeholder="University Name *"
                required
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <select
                value={editUniForm.university_type}
                onChange={(e) => setEditUniForm({ ...editUniForm, university_type: e.target.value })}
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              >
                <option value="Public">Public</option>
                <option value="Private">Private</option>
                <option value="Government">Government</option>
                <option value="Other">Other</option>
              </select>
              <input
                value={editUniForm.website}
                onChange={(e) => setEditUniForm({ ...editUniForm, website: e.target.value })}
                placeholder="Website URL"
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <input
                value={editUniForm.contact_email}
                onChange={(e) => setEditUniForm({ ...editUniForm, contact_email: e.target.value })}
                placeholder="Official Email Address"
                type="email"
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <input
                value={editUniForm.contact_number}
                onChange={(e) => setEditUniForm({ ...editUniForm, contact_number: e.target.value })}
                placeholder="Contact Number"
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <input
                value={editUniForm.established_year}
                onChange={(e) => setEditUniForm({ ...editUniForm, established_year: e.target.value })}
                placeholder="Established Year"
                type="number"
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <select
                value={editUniForm.status}
                onChange={(e) => setEditUniForm({ ...editUniForm, status: e.target.value })}
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <input
                value={editUniForm.country}
                onChange={(e) => setEditUniForm({ ...editUniForm, country: e.target.value })}
                placeholder="Country"
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <input
                value={editUniForm.province}
                onChange={(e) => setEditUniForm({ ...editUniForm, province: e.target.value })}
                placeholder="Province"
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <input
                value={editUniForm.city}
                onChange={(e) => setEditUniForm({ ...editUniForm, city: e.target.value })}
                placeholder="City *"
                required
                className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
            </div>
            <input
              value={editUniForm.main_address}
              onChange={(e) => setEditUniForm({ ...editUniForm, main_address: e.target.value })}
              placeholder="Main Campus Address"
              className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <input
              value={editUniForm.short_description}
              onChange={(e) => setEditUniForm({ ...editUniForm, short_description: e.target.value })}
              placeholder="Short Description"
              className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <textarea
              value={editUniForm.full_description}
              onChange={(e) => setEditUniForm({ ...editUniForm, full_description: e.target.value })}
              placeholder="Full Description"
              rows={3}
              className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <button
              type="submit"
              disabled={savingUni}
              className="rounded-lg bg-[#741F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5d182a] disabled:opacity-50"
            >
              {savingUni ? "Saving..." : "Save University Changes"}
            </button>
          </form>
        )}

        {detailTab === "campuses" && (
          <div className="space-y-4">
            <form onSubmit={handleSaveCampus} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm space-y-3 p-5">
              <h3 className="text-sm font-bold text-[#171717]">
                {editingCampusId ? "Edit Campus" : "Add Campus"}
              </h3>
              <div className="grid gap-3 md:grid-cols-3">
                <input
                  value={campusForm.name}
                  onChange={(e) => setCampusForm({ ...campusForm, name: e.target.value })}
                  placeholder="Campus Name *"
                  required
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <input
                  value={campusForm.city}
                  onChange={(e) => setCampusForm({ ...campusForm, city: e.target.value })}
                  placeholder="City *"
                  required
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <input
                  value={campusForm.province}
                  onChange={(e) => setCampusForm({ ...campusForm, province: e.target.value })}
                  placeholder="Province"
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <input
                  value={campusForm.contact_number}
                  onChange={(e) => setCampusForm({ ...campusForm, contact_number: e.target.value })}
                  placeholder="Contact Number"
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <input
                  value={campusForm.address}
                  onChange={(e) => setCampusForm({ ...campusForm, address: e.target.value })}
                  placeholder="Campus Address"
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <select
                  value={campusForm.status}
                  onChange={(e) => setCampusForm({ ...campusForm, status: e.target.value })}
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <input
                value={campusForm.short_description}
                onChange={(e) => setCampusForm({ ...campusForm, short_description: e.target.value })}
                placeholder="Short Description"
                className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <textarea
                value={campusForm.detailed_description}
                onChange={(e) => setCampusForm({ ...campusForm, detailed_description: e.target.value })}
                placeholder="Detailed Description"
                rows={2}
                className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-[#741F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5d182a]"
                >
                  {editingCampusId ? "Update Campus" : "Add Campus"}
                </button>
                {editingCampusId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCampusId(null);
                      setCampusForm(emptyCampusForm);
                    }}
                    className="rounded-lg border border-[#171717]/20 px-3 py-2 text-xs font-semibold text-[#171717]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-2">
              {campuses.map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold text-[#171717]">{c.name}</p>
                    <p className="text-xs text-[#171717]/65">
                      {c.city}{c.province ? `, ${c.province}` : ""} &middot; {c.status}
                    </p>
                  </div>
                  <div className="flex gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCampusId(c.id);
                        setCampusForm({
                          name: c.name,
                          short_description: c.short_description || "",
                          detailed_description: c.detailed_description || "",
                          address: c.address || "",
                          city: c.city,
                          province: c.province || "",
                          contact_number: c.contact_number || "",
                          status: c.status,
                        });
                      }}
                      className="text-[#741F35] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCampus(c.id, c.name)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {detailTab === "faculties" && (
          <div className="space-y-4">
            <form onSubmit={handleSaveFaculty} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm space-y-3 p-5">
              <h3 className="text-sm font-bold text-[#171717]">
                {editingFacultyId ? "Edit Faculty" : "Add Faculty"}
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={facultyForm.name}
                  onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                  placeholder="Faculty Name *"
                  required
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <select
                  value={facultyForm.campus_id}
                  onChange={(e) => setFacultyForm({ ...facultyForm, campus_id: e.target.value })}
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                >
                  <option value="">All / Main Campus</option>
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <input
                value={facultyForm.description}
                onChange={(e) => setFacultyForm({ ...facultyForm, description: e.target.value })}
                placeholder="Description"
                className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#741F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5d182a]"
              >
                {editingFacultyId ? "Update Faculty" : "Add Faculty"}
              </button>
            </form>
            <div className="space-y-2">
              {faculties.map((f) => (
                <div key={f.id} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold text-[#171717]">{f.name}</p>
                    {f.description && <p className="text-xs text-[#171717]/65">{f.description}</p>}
                  </div>
                  <div className="flex gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFacultyId(f.id);
                        setFacultyForm({
                          name: f.name,
                          description: f.description || "",
                          campus_id: f.campus_id ? String(f.campus_id) : "",
                        });
                      }}
                      className="text-[#741F35] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFaculty(f.id, f.name)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {detailTab === "departments" && (
          <div className="space-y-4">
            <form onSubmit={handleSaveDepartment} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm space-y-3 p-5">
              <h3 className="text-sm font-bold text-[#171717]">
                {editingDeptId ? "Edit Department & Discipline" : "Add Department & Discipline"}
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  placeholder="Department Name *"
                  required
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <input
                  value={deptForm.discipline}
                  onChange={(e) => setDeptForm({ ...deptForm, discipline: e.target.value })}
                  placeholder="Discipline (e.g. Computing, Engineering)"
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <select
                  value={deptForm.campus_id}
                  onChange={(e) => setDeptForm({ ...deptForm, campus_id: e.target.value })}
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                >
                  <option value="">All / Main Campus</option>
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={deptForm.faculty_id}
                  onChange={(e) => setDeptForm({ ...deptForm, faculty_id: e.target.value })}
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                >
                  <option value="">No Faculty Selected</option>
                  {faculties.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#741F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5d182a]"
              >
                {editingDeptId ? "Update Department" : "Add Department"}
              </button>
            </form>
            <div className="space-y-2">
              {departments.map((d) => (
                <div key={d.id} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold text-[#171717]">{d.name}</p>
                    <p className="text-xs text-[#171717]/65">
                      Discipline: {d.discipline || "—"}
                    </p>
                  </div>
                  <div className="flex gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDeptId(d.id);
                        setDeptForm({
                          name: d.name,
                          discipline: d.discipline || "",
                          campus_id: d.campus_id ? String(d.campus_id) : "",
                          faculty_id: d.faculty_id ? String(d.faculty_id) : "",
                        });
                      }}
                      className="text-[#741F35] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDepartment(d.id, d.name)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {detailTab === "programs" && (
          <div className="space-y-4">
            <form onSubmit={handleSaveProgram} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm space-y-3 p-5">
              <h3 className="text-sm font-bold text-[#171717]">
                {editingProgId ? "Edit Degree Program" : "Add Degree Program"}
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={progForm.name}
                  onChange={(e) => setProgForm({ ...progForm, name: e.target.value })}
                  placeholder="Program Name (e.g. BS Computer Science) *"
                  required
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <input
                  value={progForm.level}
                  onChange={(e) => setProgForm({ ...progForm, level: e.target.value })}
                  placeholder="Level (BS, MS, PhD, BE, MBA)"
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                />
                <select
                  value={progForm.department_id}
                  onChange={(e) => setProgForm({ ...progForm, department_id: e.target.value })}
                  required
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                >
                  <option value="">Select Department *</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <select
                  value={progForm.campus_id}
                  onChange={(e) => setProgForm({ ...progForm, campus_id: e.target.value })}
                  className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
                >
                  <option value="">All / Main Campus</option>
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#741F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5d182a]"
              >
                {editingProgId ? "Update Program" : "Add Program"}
              </button>
            </form>
            <div className="space-y-2">
              {programs.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold text-[#171717]">{p.name}</p>
                    <p className="text-xs text-[#171717]/65">Level: {p.level}</p>
                  </div>
                  <div className="flex gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProgId(p.id);
                        setProgForm({
                          name: p.name,
                          level: p.level,
                          campus_id: p.campus_id ? String(p.campus_id) : "",
                          department_id: String(p.department_id),
                        });
                      }}
                      className="text-[#741F35] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProgram(p.id, p.name)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#171717]">University Control Center</h2>
          <p className="text-xs text-[#171717]/65">
            Manage universities, campuses, faculties, departments, programs, and disciplines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(!showAddModal)}
          className="rounded-lg bg-[#741F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5d182a]"
        >
          {showAddModal ? "Close Form" : "+ Add University"}
        </button>
      </div>

      {showAddModal && (
        <form onSubmit={handleCreateUniversity} className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm space-y-5 p-6">
          <h3 className="text-sm font-bold text-[#171717]">Add New University</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <input
              value={uniForm.name}
              onChange={(e) => setUniForm({ ...uniForm, name: e.target.value })}
              placeholder="University Name *"
              required
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <select
              value={uniForm.university_type}
              onChange={(e) => setUniForm({ ...uniForm, university_type: e.target.value })}
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            >
              <option value="Public">Public</option>
              <option value="Private">Private</option>
              <option value="Government">Government</option>
              <option value="Other">Other</option>
            </select>
            <input
              value={uniForm.website}
              onChange={(e) => setUniForm({ ...uniForm, website: e.target.value })}
              placeholder="Website URL"
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <input
              value={uniForm.contact_email}
              onChange={(e) => setUniForm({ ...uniForm, contact_email: e.target.value })}
              placeholder="Official Email Address"
              type="email"
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <input
              value={uniForm.contact_number}
              onChange={(e) => setUniForm({ ...uniForm, contact_number: e.target.value })}
              placeholder="Contact Number"
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <input
              value={uniForm.established_year}
              onChange={(e) => setUniForm({ ...uniForm, established_year: e.target.value })}
              placeholder="Established Year (e.g. 1991)"
              type="number"
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <select
              value={uniForm.status}
              onChange={(e) => setUniForm({ ...uniForm, status: e.target.value })}
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <input
              value={uniForm.country}
              onChange={(e) => setUniForm({ ...uniForm, country: e.target.value })}
              placeholder="Country"
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <input
              value={uniForm.province}
              onChange={(e) => setUniForm({ ...uniForm, province: e.target.value })}
              placeholder="Province"
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
            <input
              value={uniForm.city}
              onChange={(e) => setUniForm({ ...uniForm, city: e.target.value })}
              placeholder="City *"
              required
              className="rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
            />
          </div>
          <input
            value={uniForm.main_address}
            onChange={(e) => setUniForm({ ...uniForm, main_address: e.target.value })}
            placeholder="Main Campus Address"
            className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
          />
          <input
            value={uniForm.short_description}
            onChange={(e) => setUniForm({ ...uniForm, short_description: e.target.value })}
            placeholder="Short Description"
            className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
          />
          <textarea
            value={uniForm.full_description}
            onChange={(e) => setUniForm({ ...uniForm, full_description: e.target.value })}
            placeholder="Full Description"
            rows={3}
            className="w-full rounded-lg border border-[#171717]/20 bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#171717]/50 focus:border-[#741F35] focus:outline-none focus:ring-2 focus:ring-[#741F35]/20"
          />
          <button
            type="submit"
            disabled={savingUni}
            className="rounded-lg bg-[#741F35] px-5 py-2 text-xs font-semibold text-white hover:bg-[#5d182a] disabled:opacity-50"
          >
            {savingUni ? "Creating..." : "Create University"}
          </button>
        </form>
      )}

      <div className="rounded-xl border border-[#E9E0D5] bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E9E0D5] bg-[#F5F1E9] text-xs uppercase text-[#171717]/65">
            <tr>
              <th className="px-4 py-3">University</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Campuses</th>
              <th className="px-4 py-3">Departments</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E0D5]">
            {universities.map((u) => (
              <tr key={u.id} className="hover:bg-[#F5F1E9]/60">
                <td className="px-4 py-3 font-semibold text-[#171717]">{u.name}</td>
                <td className="px-4 py-3 text-[#171717]/65">{u.city}</td>
                <td className="px-4 py-3 text-[#171717]/65">{u.university_type || "Public"}</td>
                <td className="px-4 py-3 text-[#171717]/65">{u.campus_count ?? 0}</td>
                <td className="px-4 py-3 text-[#171717]/65">{u.department_count ?? u.project_count}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#F5F1E9] px-2 py-0.5 text-xs font-semibold uppercase text-[#171717]">
                    {u.status || "active"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setDetailTab("overview");
                        setSelectedUni(u);
                      }}
                      className="text-[#741F35] hover:underline"
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteUniversity(u.id, u.name)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {universities.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-[#171717]/65">
                  No universities added yet. Click &ldquo;+ Add University&rdquo; to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
