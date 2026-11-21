"use client";

import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROJECTS_SECTION } from "@/lib/constants";
import type { ProjectGalleryProps } from "@/types/ui/project-showcase";

export function ProjectGallery({ projects, activeId, onSelect }: ProjectGalleryProps) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between sm:mb-6">
        <div className="flex items-center gap-2">
          <Layers size={16} className="text-sky" />
          <h3 className="text-base font-bold text-navy sm:text-lg">
            {PROJECTS_SECTION.galleryTitle}
          </h3>
        </div>
        <span className="hidden text-xs font-medium text-slate-400 sm:inline">
          {PROJECTS_SECTION.galleryHint}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {projects.map((project, index) => {
          const selected = project.id === activeId;
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelect(project.id)}
              className={cn(
                "group flex flex-col overflow-hidden rounded-xl border bg-white text-left transition-all duration-300",
                selected
                  ? "border-sky bg-sky/[0.03] shadow-md ring-2 ring-sky/25"
                  : "border-slate-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              )}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                />
                <span className="absolute left-2 top-2 rounded bg-navy/85 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-md">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {selected && (
                  <span className="absolute right-2 top-2 rounded bg-sky px-1.5 py-0.5 text-[9px] font-bold text-white">
                    Viewing
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-sky">
                  {project.category}
                </p>
                <h4 className="mb-1 truncate text-xs font-bold text-navy transition-colors group-hover:text-sky sm:text-sm">
                  {project.name}
                </h4>
                <p className="mb-3 line-clamp-2 flex-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
                  {project.description}
                </p>
                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <span className="text-[10px] font-semibold text-slate-400">
                    {project.projectUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  </span>
                  <Link
                    href={project.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="rounded-md p-1 text-slate-400 transition-colors hover:bg-sky/10 hover:text-sky"
                    aria-label={`Open ${project.name}`}
                  >
                    <ExternalLink size={13} />
                  </Link>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
