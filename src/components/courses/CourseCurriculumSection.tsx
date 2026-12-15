"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpenCheck, CheckCircle2, ChevronDown, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { COURSE_PAGE_COPY, DETAILED_CURRICULUM } from "@/lib/constants/courses";
import { MotionSection } from "@/components/common/MotionSection";
import type { CourseCurriculumSectionProps, CourseLevel } from "@/types/courses";

const INITIAL_OPEN_BY_LEVEL: Record<CourseLevel, string[]> = {
  beginner: DETAILED_CURRICULUM.beginner.modules[0]?.id
    ? [DETAILED_CURRICULUM.beginner.modules[0].id]
    : [],
  advanced: DETAILED_CURRICULUM.advanced.modules[0]?.id
    ? [DETAILED_CURRICULUM.advanced.modules[0].id]
    : [],
};

export function CourseCurriculumSection({
  activeLevel,
  onChangeLevel,
}: CourseCurriculumSectionProps) {
  const curriculum = DETAILED_CURRICULUM[activeLevel];
  const [openByLevel, setOpenByLevel] =
    useState<Record<CourseLevel, string[]>>(INITIAL_OPEN_BY_LEVEL);
  const openIds = openByLevel[activeLevel];

  const toggleModule = (id: string) => {
    setOpenByLevel((prev) => {
      const current = prev[activeLevel];
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      return { ...prev, [activeLevel]: next };
    });
  };

  const allExpanded = openIds.length === curriculum.modules.length;
  const toggleAll = () => {
    setOpenByLevel((prev) => ({
      ...prev,
      [activeLevel]: allExpanded ? [] : curriculum.modules.map((m) => m.id),
    }));
  };

  return (
    <section id="curriculum" className="scroll-mt-24 bg-white py-14 sm:py-20 border-b border-border-light">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <MotionSection className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <p className="section-label mb-2">{COURSE_PAGE_COPY.curriculum.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-navy tracking-tight">
            {COURSE_PAGE_COPY.curriculum.heading}
          </h2>
          <div className="accent-bar mx-auto mt-4 mb-4" />
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {COURSE_PAGE_COPY.curriculum.description}
          </p>
        </MotionSection>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 sm:mb-8">
          <div
            role="tablist"
            aria-label="Course curriculum track"
            className="inline-flex p-1 rounded-xl bg-off-white border border-border-light w-full sm:w-auto"
          >
            {(["beginner", "advanced"] as const).map((level) => {
              const item = DETAILED_CURRICULUM[level];
              const isSelected = activeLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onChangeLevel(level)}
                  className={cn(
                    "flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                    isSelected ? "bg-navy text-white shadow-xs" : "text-charcoal hover:text-navy"
                  )}
                >
                  {item.label} ({item.duration})
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="text-xs font-semibold text-sky hover:text-navy transition-colors cursor-pointer"
          >
            {allExpanded ? "Collapse All Modules" : "Expand All Modules"}
          </button>
        </div>

        <div className="rounded-xl bg-off-white border border-border-light px-5 py-4 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-sky/10 flex items-center justify-center shrink-0 mt-0.5">
              <BookOpenCheck size={17} className="text-sky" />
            </div>
            <div>
              <h3 className="text-base font-bold text-navy">{curriculum.label} — Detailed Syllabus</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{curriculum.subtitle}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy bg-white border border-border-light rounded-full px-3 py-1">
            <Clock size={13} className="text-sky" />
            {curriculum.duration} · {curriculum.modules.length} Modules
          </span>
        </div>

        <div className="space-y-3">
          {curriculum.modules.map((mod) => {
            const isOpen = openIds.includes(mod.id);
            const panelId = `${mod.id}-panel`;
            const btnId = `${mod.id}-btn`;

            return (
              <div
                key={mod.id}
                className={cn(
                  "rounded-xl border transition-colors overflow-hidden",
                  isOpen ? "border-sky/50 bg-white shadow-sm" : "border-border-light bg-white hover:border-slate-300"
                )}
              >
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleModule(mod.id)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-off-white/70 transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sky bg-sky/10 px-2.5 py-0.5 rounded-full">
                        {mod.numberLabel}
                      </span>
                      <span className="text-xs text-slate-500">{mod.topics.length} topics</span>
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-navy">
                      {mod.numberLabel} – {mod.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{mod.summary}</p>
                  </div>
                  <ChevronDown
                    size={18}
                    className={cn("text-sky shrink-0 transition-transform duration-200", isOpen && "rotate-180")}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-3 border-t border-slate-100 bg-off-white/40">
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {mod.topics.map((topic) => (
                            <li
                              key={topic}
                              className="flex items-start gap-2.5 rounded-lg bg-white border border-border-light px-3.5 py-2.5 text-sm text-navy"
                            >
                              <CheckCircle2 size={15} className="text-sky shrink-0 mt-0.5" />
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
