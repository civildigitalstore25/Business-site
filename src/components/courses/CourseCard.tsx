"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookOpen, CheckCircle2, Clock, FolderGit2, Sparkles } from "lucide-react";
import { FRAMER_VIEWPORT } from "@/lib/constants/animations";
import type { CourseCardProps } from "@/types/courses";

export function CourseCard({
  card,
  index,
  onViewCurriculum,
  onSelectCourseForEnroll,
}: CourseCardProps) {
  const isAdvanced = card.id === "advanced";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={FRAMER_VIEWPORT}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      className={
        isAdvanced
          ? "flex flex-col rounded-2xl bg-navy text-white border border-slate-800 shadow-xl overflow-hidden"
          : "flex flex-col rounded-2xl bg-white text-navy border border-border-light shadow-sm overflow-hidden"
      }
    >
      <div
        className={
          isAdvanced
            ? "p-6 sm:p-8 border-b border-slate-800 bg-gradient-to-br from-navy via-navy to-navy-light"
            : "p-6 sm:p-8 border-b border-border-light bg-gradient-to-br from-white to-off-white"
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span
            className={
              isAdvanced
                ? "inline-flex items-center gap-1.5 rounded-full bg-sky/20 border border-sky/30 px-3 py-1 text-xs font-semibold text-sky-light"
                : "inline-flex items-center gap-1.5 rounded-full bg-sky/10 border border-sky/20 px-3 py-1 text-xs font-semibold text-sky"
            }
          >
            {isAdvanced ? <Sparkles size={13} /> : <BookOpen size={13} />}
            {card.audienceTag}
          </span>

          <span
            className={
              isAdvanced
                ? "inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200"
                : "inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-navy"
            }
          >
            <Clock size={13} className="text-sky" />
            Duration: {card.duration}
          </span>
        </div>

        <h3 className={isAdvanced ? "text-2xl sm:text-[1.7rem] font-bold text-white" : "text-2xl sm:text-[1.7rem] font-bold text-navy"}>
          {card.title}
        </h3>

        <p className={isAdvanced ? "mt-3 text-sm sm:text-base text-slate-300 leading-relaxed" : "mt-3 text-sm sm:text-base text-slate-600 leading-relaxed"}>
          {card.description}
        </p>
      </div>

      <div className="flex-1 p-6 sm:p-8 space-y-6">
        {card.curriculumGroups.map((group) => {
          const isProjects = group.title === "Projects";
          const isAdvancedTopics = group.title === "Advanced Topics";
          const startNumber = group.title === "Backend Development" ? 5 : 1;

          return (
            <div key={group.title}>
              <h4
                className={
                  isAdvanced
                    ? "text-xs font-bold uppercase tracking-wider text-sky-light mb-3 flex items-center gap-2"
                    : "text-xs font-bold uppercase tracking-wider text-sky mb-3 flex items-center gap-2"
                }
              >
                {isProjects && <FolderGit2 size={14} />}
                {group.title}
              </h4>

              {group.numbered ? (
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.items.map((item, itemIdx) => (
                    <li
                      key={item}
                      className={
                        isAdvanced
                          ? "flex items-center gap-2.5 rounded-lg bg-white/5 border border-slate-800 px-3 py-2 text-sm text-slate-200"
                          : "flex items-center gap-2.5 rounded-lg bg-off-white border border-border-light px-3 py-2 text-sm text-navy font-medium"
                      }
                    >
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-sky/15 text-sky text-[11px] font-bold shrink-0">
                        {startNumber + itemIdx}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <ul className={isAdvancedTopics ? "grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5" : "space-y-1.5"}>
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className={
                        isAdvanced
                          ? "flex items-start gap-2 text-xs sm:text-sm text-slate-300"
                          : "flex items-start gap-2 text-sm text-charcoal"
                      }
                    >
                      <CheckCircle2
                        size={15}
                        className={isAdvanced ? "text-sky-light shrink-0 mt-0.5" : "text-sky shrink-0 mt-0.5"}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-6 sm:p-8 pt-0 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => onViewCurriculum(card.id)}
          className="btn-sky flex-1 inline-flex items-center justify-center gap-2 text-sm cursor-pointer"
        >
          {card.ctaLabel}
          <ArrowRight size={15} />
        </button>
        <button
          type="button"
          onClick={() => onSelectCourseForEnroll(card.selectOptionValue)}
          className={
            isAdvanced
              ? "rounded-lg border border-slate-600 px-5 py-2.5 sm:py-3 text-sm font-semibold text-white hover:border-sky-light hover:text-sky-light transition-colors cursor-pointer"
              : "btn-outline text-sm cursor-pointer"
          }
        >
          Enroll Now
        </button>
      </div>
    </motion.article>
  );
}
