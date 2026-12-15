"use client";

import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, Code2, Layers, Sparkles } from "lucide-react";
import { COURSE_PAGE_COPY, HERO_COURSE_OPTIONS } from "@/lib/constants/courses";
import { scrollToSectionId } from "@/lib/scroll-to-section";
import type { CourseHeroSectionProps } from "@/types/courses";

export function CourseHeroSection({ onSelectTrack }: CourseHeroSectionProps) {
  const { hero } = COURSE_PAGE_COPY;

  return (
    <section className="relative bg-off-white overflow-hidden border-b border-border-light">
      <div className="absolute inset-0 hero-pattern pointer-events-none" />
      <div
        aria-hidden
        className="absolute -top-24 right-0 w-[440px] h-[440px] rounded-full bg-sky/10 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden
        className="absolute -bottom-24 left-0 w-[340px] h-[340px] rounded-full bg-navy/5 blur-3xl pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-border-light px-3.5 py-1.5 shadow-xs mb-5">
              <Code2 size={14} className="text-sky" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-navy">
                {hero.eyebrow}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-extrabold text-navy leading-[1.12] tracking-tight">
              {hero.heading}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-charcoal leading-relaxed max-w-xl">
              {hero.description}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToSectionId("courses")}
                className="btn-outline bg-white inline-flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                {hero.exploreCta}
                <Layers size={15} />
              </button>
              <button
                type="button"
                onClick={() => scrollToSectionId("enroll-form")}
                className="btn-sky inline-flex items-center justify-center gap-2 text-sm shadow-sm shadow-sky/20 cursor-pointer"
              >
                {hero.enrollCta}
                <ArrowRight size={15} />
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-border-light flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-sky" />
                Beginner &amp; Advanced Tracks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-sky" />
                Frontend &amp; Backend Mini Projects
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-sky" />
                22+ Real-World Technologies
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6 space-y-4"
          >
            {HERO_COURSE_OPTIONS.map((option, idx) => {
              const isAdvanced = option.id === "advanced";
              return (
                <div
                  key={option.id}
                  onClick={() => {
                    onSelectTrack?.(option.id);
                    scrollToSectionId("courses");
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectTrack?.(option.id);
                      scrollToSectionId("courses");
                    }
                  }}
                  className={
                    isAdvanced
                      ? "group relative rounded-2xl bg-navy text-white border border-slate-800 p-6 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-sky/60 cursor-pointer"
                      : "group relative rounded-2xl bg-white text-navy border border-border-light p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky hover:shadow-md cursor-pointer"
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <span
                      className={
                        isAdvanced
                          ? "inline-flex items-center gap-1.5 rounded-full bg-sky/20 border border-sky/30 px-3 py-1 text-[11px] font-semibold text-sky-light"
                          : "inline-flex items-center gap-1.5 rounded-full bg-sky/10 border border-sky/20 px-3 py-1 text-[11px] font-semibold text-sky"
                      }
                    >
                      {idx === 1 && <Sparkles size={12} />}
                      {option.badge}
                    </span>
                    <span
                      className={
                        isAdvanced
                          ? "inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 bg-white/10 px-3 py-1 rounded-full"
                          : "inline-flex items-center gap-1.5 text-xs font-semibold text-navy bg-slate-100 px-3 py-1 rounded-full"
                      }
                    >
                      <Clock size={13} className="text-sky" />
                      Duration: {option.duration}
                    </span>
                  </div>

                  <h2
                    className={
                      isAdvanced
                        ? "text-lg sm:text-xl font-bold text-white group-hover:text-sky-light transition-colors"
                        : "text-lg sm:text-xl font-bold text-navy group-hover:text-sky transition-colors"
                    }
                  >
                    {option.title}
                  </h2>

                  <ul className="mt-3 space-y-1.5">
                    {option.highlights.map((item) => (
                      <li
                        key={item}
                        className={
                          isAdvanced
                            ? "flex items-start gap-2 text-sm text-slate-300"
                            : "flex items-start gap-2 text-sm text-charcoal"
                        }
                      >
                        <CheckCircle2
                          size={15}
                          className={
                            isAdvanced
                              ? "text-sky-light shrink-0 mt-0.5"
                              : "text-sky shrink-0 mt-0.5"
                          }
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
