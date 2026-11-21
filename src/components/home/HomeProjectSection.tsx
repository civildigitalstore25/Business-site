"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { PROJECTS, PROJECTS_SECTION } from "@/lib/constants";
import { MotionSection } from "@/components/common/MotionSection";
import { ProjectSpotlight } from "@/components/home/ProjectSpotlight";
import { ProjectGallery } from "@/components/home/ProjectGallery";

export function HomeProjectSection() {
  const [activeId, setActiveId] = useState(PROJECTS[0].id);
  const activeIndex = Math.max(
    0,
    PROJECTS.findIndex((project) => project.id === activeId)
  );
  const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0];

  const goRelative = (step: number) => {
    const next = (activeIndex + step + PROJECTS.length) % PROJECTS.length;
    setActiveId(PROJECTS[next].id);
  };

  return (
    <section
      className="scroll-mt-24 bg-gradient-to-b from-slate-50 via-white to-slate-50 py-12 sm:py-20 lg:py-24"
      id="projects"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionSection className="mx-auto mb-8 max-w-3xl text-center sm:mb-12">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-sky/20 bg-sky/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky sm:mb-4">
            <Sparkles size={13} className="shrink-0" />
            <span>{PROJECTS_SECTION.eyebrow}</span>
          </div>
          <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-navy sm:mb-4 sm:text-4xl lg:text-5xl">
            {PROJECTS_SECTION.title}
          </h2>
          <p className="mx-auto max-w-2xl text-xs leading-relaxed text-[#64748B] sm:text-base lg:text-lg">
            {PROJECTS_SECTION.subtitle}
          </p>
        </MotionSection>

        <MotionSection delay={0.1} className="mb-10 sm:mb-14">
          <ProjectSpotlight
            project={activeProject}
            index={activeIndex}
            total={PROJECTS.length}
            onPrev={() => goRelative(-1)}
            onNext={() => goRelative(1)}
          />
        </MotionSection>

        <MotionSection delay={0.2}>
          <ProjectGallery
            projects={PROJECTS}
            activeId={activeId}
            onSelect={setActiveId}
          />
        </MotionSection>
      </div>
    </section>
  );
}
