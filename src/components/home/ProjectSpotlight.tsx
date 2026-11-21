"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Globe,
} from "lucide-react";
import { SectionLink } from "@/components/common/SectionLink";
import { PROJECTS_SECTION, ROUTES } from "@/lib/constants";
import type { ProjectSpotlightProps } from "@/types/ui/project-showcase";

export function ProjectSpotlight({
  project,
  index,
  total,
  onPrev,
  onNext,
}: ProjectSpotlightProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
      <div className="grid lg:grid-cols-12">
        <div className="group relative flex flex-col overflow-hidden bg-slate-950 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3.5 py-2.5 sm:px-4 sm:py-3">
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <div className="flex max-w-[60%] items-center gap-1.5 truncate rounded-md border border-slate-800 bg-slate-950/80 px-2.5 py-1 font-mono text-[10px] text-slate-400 sm:text-[11px]">
              <Globe size={11} className="shrink-0 text-sky" />
              <span className="truncate">{project.projectUrl.replace(/^https?:\/\//, "")}</span>
            </div>
            <span className="shrink-0 text-[10px] font-semibold tabular-nums text-slate-500">
              {index + 1} / {total}
            </span>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950 sm:aspect-video lg:aspect-auto lg:h-[420px]">
            <Image
              src={project.image}
              alt={project.imageAlt}
              fill
              priority
              className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 55vw"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:p-5">
              <Link
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-sky px-4 py-2 text-xs font-bold text-white shadow-lg hover:bg-[#0369A1]"
              >
                {PROJECTS_SECTION.visitLabel}
                <ExternalLink size={14} />
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-5 lg:p-8">
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="rounded-md border border-sky/20 bg-sky/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-sky sm:text-[11px]">
                {project.category}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label={PROJECTS_SECTION.prevLabel}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-sky hover:text-sky"
                >
                  <ArrowLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label={PROJECTS_SECTION.nextLabel}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-sky hover:text-sky"
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <h3 className="mb-2 text-xl font-bold tracking-tight text-navy sm:mb-3 sm:text-2xl lg:text-3xl">
              {project.name}
            </h3>
            <p className="mb-5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {project.description}
            </p>

            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 sm:text-xs">
              {PROJECTS_SECTION.featuresLabel}
            </p>
            <ul className="space-y-2">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-sky" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:pt-5">
            <Link
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky/20 transition-all hover:gap-3 hover:bg-[#0369A1] sm:w-auto sm:py-3"
            >
              {PROJECTS_SECTION.visitLabel}
              <ExternalLink size={14} />
            </Link>
            <SectionLink
              href={ROUTES.consultation}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-200 sm:w-auto sm:py-3"
            >
              {PROJECTS_SECTION.similarLabel}
              <ArrowRight size={13} />
            </SectionLink>
          </div>
        </div>
      </div>
    </div>
  );
}
