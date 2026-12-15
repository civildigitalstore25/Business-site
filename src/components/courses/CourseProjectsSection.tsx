"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Layout, ServerCog } from "lucide-react";
import { COURSE_PAGE_COPY, COURSE_PROJECTS } from "@/lib/constants/courses";
import { FRAMER_VIEWPORT } from "@/lib/constants/animations";
import { MotionSection } from "@/components/common/MotionSection";

function FrontendProjectIllustration() {
  return (
    <svg
      viewBox="0 0 360 170"
      className="w-full h-40 rounded-xl border border-border-light bg-off-white"
      role="img"
      aria-label="Frontend web interface wireframe illustration"
    >
      <rect x="16" y="14" width="328" height="142" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="16" y="14" width="328" height="24" rx="10" fill="#0F172A" />
      <circle cx="32" cy="26" r="4" fill="#38BDF8" />
      <circle cx="44" cy="26" r="4" fill="#64748B" />
      <circle cx="56" cy="26" r="4" fill="#64748B" />
      <rect x="112" y="21" width="136" height="10" rx="5" fill="#1E293B" />

      <rect x="28" y="48" width="92" height="96" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
      <rect x="38" y="60" width="56" height="8" rx="4" fill="#0284C7" />
      <rect x="38" y="76" width="72" height="6" rx="3" fill="#CBD5E1" />
      <rect x="38" y="88" width="64" height="6" rx="3" fill="#CBD5E1" />
      <rect x="38" y="100" width="68" height="6" rx="3" fill="#CBD5E1" />
      <rect x="38" y="120" width="72" height="14" rx="5" fill="#0284C7" opacity="0.16" />

      <rect x="132" y="48" width="200" height="44" rx="8" fill="#F0F9FF" stroke="#BAE6FD" />
      <rect x="144" y="60" width="90" height="8" rx="4" fill="#0F172A" />
      <rect x="144" y="74" width="142" height="6" rx="3" fill="#64748B" />

      <rect x="132" y="100" width="95" height="44" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="142" y="112" width="44" height="7" rx="3.5" fill="#0284C7" />
      <rect x="142" y="125" width="70" height="6" rx="3" fill="#CBD5E1" />

      <rect x="237" y="100" width="95" height="44" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="247" y="112" width="44" height="7" rx="3.5" fill="#0F172A" />
      <rect x="247" y="125" width="70" height="6" rx="3" fill="#CBD5E1" />
    </svg>
  );
}

function BackendProjectIllustration() {
  return (
    <svg
      viewBox="0 0 360 170"
      className="w-full h-40 rounded-xl border border-border-light bg-off-white"
      role="img"
      aria-label="Backend REST API and database architecture illustration"
    >
      <rect x="16" y="14" width="328" height="142" rx="10" fill="#0F172A" />
      <rect x="28" y="28" width="142" height="114" rx="8" fill="#1E293B" stroke="#334155" />
      <rect x="38" y="40" width="42" height="16" rx="4" fill="#0284C7" />
      <text x="59" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">POST</text>
      <rect x="86" y="44" width="72" height="8" rx="4" fill="#94A3B8" />

      <rect x="38" y="66" width="42" height="16" rx="4" fill="#10B981" />
      <text x="59" y="77" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">GET</text>
      <rect x="86" y="70" width="72" height="8" rx="4" fill="#94A3B8" />

      <rect x="38" y="92" width="42" height="16" rx="4" fill="#F59E0B" />
      <text x="59" y="103" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="bold">PUT</text>
      <rect x="86" y="96" width="72" height="8" rx="4" fill="#94A3B8" />

      <rect x="38" y="118" width="120" height="12" rx="4" fill="#0F172A" />
      <circle cx="48" cy="124" r="3" fill="#38BDF8" />
      <rect x="57" y="122" width="66" height="4" rx="2" fill="#38BDF8" opacity="0.7" />

      <path d="M174 68 H206" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M174 102 H206" stroke="#10B981" strokeWidth="2" strokeDasharray="4 3" />

      <rect x="210" y="34" width="120" height="46" rx="8" fill="#1E293B" stroke="#38BDF8" strokeOpacity="0.5" />
      <rect x="224" y="47" width="64" height="7" rx="3.5" fill="#38BDF8" />
      <rect x="224" y="61" width="90" height="6" rx="3" fill="#94A3B8" />

      <rect x="210" y="92" width="120" height="48" rx="8" fill="#1E293B" stroke="#10B981" strokeOpacity="0.5" />
      <ellipse cx="234" cy="108" rx="11" ry="4" fill="#10B981" />
      <path d="M223 108 v14 c0 2.2 4.9 4 11 4 s11-1.8 11-4 v-14" fill="none" stroke="#10B981" strokeWidth="2" />
      <rect x="254" y="107" width="62" height="6" rx="3" fill="#E2E8F0" />
      <rect x="254" y="119" width="48" height="5" rx="2.5" fill="#94A3B8" />
    </svg>
  );
}

export function CourseProjectsSection() {
  const { projects } = COURSE_PAGE_COPY;

  return (
    <section
      id="projects"
      className="scroll-mt-24 bg-off-white py-14 sm:py-20 border-b border-border-light"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <MotionSection className="max-w-3xl mx-auto text-center mb-10 sm:mb-14">
          <p className="section-label mb-2">{projects.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-navy tracking-tight">
            {projects.heading}
          </h2>
          <div className="accent-bar mx-auto mt-4 mb-4" />
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {projects.description}
          </p>
        </MotionSection>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {COURSE_PROJECTS.map((project, idx) => {
            const isFrontend = project.id === "frontend";
            const Icon = isFrontend ? Layout : ServerCog;

            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={FRAMER_VIEWPORT}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-white border border-border-light rounded-2xl p-6 sm:p-8 shadow-sm card-hover flex flex-col"
              >
                <div className="mb-6">
                  {isFrontend ? (
                    <FrontendProjectIllustration />
                  ) : (
                    <BackendProjectIllustration />
                  )}
                </div>

                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-sky/10 border border-sky/20 flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-sky" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sky">
                      {project.subtitle}
                    </p>
                    <h3 className="text-xl font-bold text-navy">{project.title}</h3>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
                  {project.description}
                </p>

                <ul className="space-y-2 mt-auto pt-4 border-t border-slate-100">
                  {project.focusAreas.map((area) => (
                    <li
                      key={area}
                      className="flex items-start gap-2.5 text-sm text-charcoal"
                    >
                      <CheckCircle2 size={15} className="text-sky shrink-0 mt-0.5" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
