"use client";

import { motion } from "framer-motion";
import { Blocks, Database, Globe, Server, Wrench } from "lucide-react";
import { COURSE_PAGE_COPY, COURSE_TECH_GROUPS } from "@/lib/constants/courses";
import { FRAMER_VIEWPORT } from "@/lib/constants/animations";
import { MotionSection } from "@/components/common/MotionSection";
import { CourseTechIcon } from "@/components/courses/CourseTechIcon";
import type { TechGroupId } from "@/types/courses";

const GROUP_ICONS: Record<TechGroupId, typeof Globe> = {
  frontend: Globe,
  backend: Server,
  database: Database,
  devtools: Wrench,
  additional: Blocks,
};

const GROUP_SPAN_CLASS: Record<TechGroupId, string> = {
  frontend: "lg:col-span-12",
  backend: "lg:col-span-6",
  database: "lg:col-span-6",
  devtools: "lg:col-span-6",
  additional: "lg:col-span-6",
};

export function CourseTechShowcase() {
  const { techShowcase } = COURSE_PAGE_COPY;

  return (
    <section
      id="technologies"
      className="scroll-mt-24 bg-white py-14 sm:py-20 border-b border-border-light"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <MotionSection className="max-w-3xl mx-auto text-center mb-10 sm:mb-14">
          <p className="section-label mb-2">{techShowcase.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-navy tracking-tight">
            {techShowcase.heading}
          </h2>
          <div className="accent-bar mx-auto mt-4 mb-4" />
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {techShowcase.description}
          </p>
        </MotionSection>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {COURSE_TECH_GROUPS.map((group, groupIdx) => {
            const Icon = GROUP_ICONS[group.id];
            const isFrontend = group.id === "frontend";

            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={FRAMER_VIEWPORT}
                transition={{ duration: 0.4, delay: groupIdx * 0.05 }}
                className={`${GROUP_SPAN_CLASS[group.id]} rounded-2xl border p-5 sm:p-6 shadow-xs ${group.accentClass}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-border-light shadow-xs flex items-center justify-center shrink-0">
                      <Icon size={18} className="text-sky" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-navy">
                        {group.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                        {group.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${group.badgeClass}`}
                  >
                    {group.technologies.length}{" "}
                    {group.technologies.length === 1 ? "Tool" : "Technologies"}
                  </span>
                </div>

                <div
                  className={
                    isFrontend
                      ? "grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3"
                      : group.technologies.length <= 2
                        ? "grid grid-cols-2 gap-3"
                        : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
                  }
                >
                  {group.technologies.map((tech) => (
                    <motion.div
                      key={tech.id}
                      whileHover={{ y: -3, scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                      className="group bg-white border border-border-light rounded-xl p-3.5 flex flex-col items-center justify-center gap-2.5 text-center shadow-2xs hover:border-sky/60 hover:shadow-md transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg bg-off-white flex items-center justify-center p-1.5 group-hover:scale-105 transition-transform">
                        <CourseTechIcon tech={tech} size={28} />
                      </div>
                      <span className="text-xs font-semibold text-navy leading-tight">
                        {tech.name}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
