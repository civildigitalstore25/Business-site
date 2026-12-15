"use client";

import { ArrowRight } from "lucide-react";
import { COURSE_PAGE_COPY } from "@/lib/constants/courses";
import { scrollToSectionId } from "@/lib/scroll-to-section";
import { MotionSection } from "@/components/common/MotionSection";

export function CourseFinalCtaSection() {
  const { finalCta } = COURSE_PAGE_COPY;

  return (
    <section className="bg-off-white border-t border-border-light py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <MotionSection>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-navy tracking-tight">
            {finalCta.heading}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {finalCta.description}
          </p>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => scrollToSectionId("enroll-form")}
              className="btn-sky inline-flex items-center gap-2 text-sm sm:text-base shadow-sm shadow-sky/20 cursor-pointer"
            >
              {finalCta.buttonLabel}
              <ArrowRight size={16} />
            </button>
          </div>
        </MotionSection>
      </div>
    </section>
  );
}
