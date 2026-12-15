"use client";

import { COURSE_CARDS, COURSE_PAGE_COPY } from "@/lib/constants/courses";
import { MotionSection } from "@/components/common/MotionSection";
import { CourseCard } from "@/components/courses/CourseCard";
import type { CourseSelectionSectionProps } from "@/types/courses";

export function CourseSelectionSection({
  onViewCurriculum,
  onSelectCourseForEnroll,
}: CourseSelectionSectionProps) {
  const { courseSelection } = COURSE_PAGE_COPY;

  return (
    <section
      id="courses"
      className="scroll-mt-24 bg-off-white py-14 sm:py-20 border-b border-border-light"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <MotionSection className="max-w-3xl mx-auto text-center mb-10 sm:mb-14">
          <p className="section-label mb-2">{courseSelection.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-navy tracking-tight">
            {courseSelection.heading}
          </h2>
          <div className="accent-bar mx-auto mt-4 mb-4" />
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {courseSelection.description}
          </p>
        </MotionSection>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {COURSE_CARDS.map((card, index) => (
            <CourseCard
              key={card.id}
              card={card}
              index={index}
              onViewCurriculum={onViewCurriculum}
              onSelectCourseForEnroll={onSelectCourseForEnroll}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
