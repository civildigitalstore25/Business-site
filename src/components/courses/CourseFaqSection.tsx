"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { COURSE_FAQS, COURSE_PAGE_COPY } from "@/lib/constants/courses";
import { MotionSection } from "@/components/common/MotionSection";

export function CourseFaqSection() {
  const [openId, setOpenId] = useState<string | null>(COURSE_FAQS[0]?.id ?? null);
  const { faq } = COURSE_PAGE_COPY;

  return (
    <section
      id="course-faq"
      className="scroll-mt-24 bg-white py-14 sm:py-20 border-t border-border-light"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <MotionSection className="text-center mb-8 sm:mb-12">
          <p className="section-label mb-2">{faq.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            {faq.heading}
          </h2>
          <div className="accent-bar mx-auto mt-4 mb-4" />
          <p className="text-sm sm:text-base text-slate-600">{faq.description}</p>
        </MotionSection>

        <div className="space-y-3">
          {COURSE_FAQS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `course-faq-panel-${item.id}`;
            const buttonId = `course-faq-btn-${item.id}`;

            return (
              <div
                key={item.id}
                className={cn(
                  "border rounded-xl overflow-hidden transition-colors",
                  isOpen ? "border-sky/50 bg-off-white/40" : "border-border-light bg-white"
                )}
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full flex items-start justify-between gap-3 px-5 py-4 text-left hover:bg-off-white transition-colors cursor-pointer"
                >
                  <span className="flex-1 min-w-0 text-sm sm:text-base font-semibold text-navy leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={17}
                    className={cn(
                      "text-sky shrink-0 mt-0.5 transition-transform duration-200",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 pt-3 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {item.answer}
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
