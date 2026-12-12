import React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { ProjectListItem } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { TechChip } from "@/components/TechChip";

interface ProjectCardProps {
  project: ProjectListItem;
  index?: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const indexLabel =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  return (
    <article className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-4 flex flex-col gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          {indexLabel && (
            <span className="font-label text-label-sm uppercase text-primary tabular-nums">
              {indexLabel}
            </span>
          )}
          <span className="font-body text-body-sm text-on-surface-variant">
            {project.university.name} · {project.department.name} · Semester {project.semester}
          </span>
        </div>
        <h2 className="font-headline text-headline-lg text-on-surface leading-snug">
          <Link
            href={`/projects/${project.id}`}
            className="hover:text-primary transition-colors duration-state-change"
          >
            {project.title}
          </Link>
        </h2>
        <div className="flex items-center gap-3 pt-1 flex-wrap">
          <StatusBadge status={project.status} />
          <span className="font-label text-label-sm uppercase text-on-surface-variant">
            · {project.category}
          </span>
          <span className="inline-flex items-center gap-1 font-body text-body-sm text-on-surface-variant tabular-nums">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            {project.view_count}
          </span>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col gap-3">
        <p className="font-body text-body-md text-on-surface text-pretty">
          {project.short_description}
        </p>
        {project.technologies.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {project.technologies.slice(0, 6).map((t) => (
              <TechChip key={t.id} name={t.name} />
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-4">
        <div className="lg:text-right flex flex-col lg:items-end gap-1">
          <span className="font-label text-label-sm uppercase text-on-surface-variant block">
            Lead &amp; Contributors
          </span>
          <div className="flex items-center gap-2 flex-wrap lg:justify-end">
            <Link
              href={`/students/${project.owner.id}`}
              className="font-body text-body-sm text-on-surface hover:text-primary underline underline-offset-4"
            >
              {project.owner.full_name}
            </Link>
          </div>
          {project.contributors.length > 1 && (
            <span className="font-body text-body-sm text-on-surface-variant">
              +{project.contributors.length - 1} collaborator
              {project.contributors.length - 1 > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <Link
          href={`/projects/${project.id}`}
          className="font-label text-label-lg text-primary underline underline-offset-4 hover:text-primary-hover transition-colors"
        >
          View Project →
        </Link>
      </div>
    </article>
  );
}
