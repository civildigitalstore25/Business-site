"use client";

import { useState } from "react";
import { scrollToSectionId } from "@/lib/scroll-to-section";
import { CourseHeroSection } from "@/components/courses/CourseHeroSection";
import { CourseTechShowcase } from "@/components/courses/CourseTechShowcase";
import { CourseSelectionSection } from "@/components/courses/CourseSelectionSection";
import { CourseCurriculumSection } from "@/components/courses/CourseCurriculumSection";
import { CourseProjectsSection } from "@/components/courses/CourseProjectsSection";
import { CourseLeadFormSection } from "@/components/courses/CourseLeadFormSection";
import { CourseFaqSection } from "@/components/courses/CourseFaqSection";
import { CourseFinalCtaSection } from "@/components/courses/CourseFinalCtaSection";
import type { CourseLevel, CourseOptionValue } from "@/types/courses";

export function CourseLandingClient() {
  const [selectedCurriculum, setSelectedCurriculum] = useState<CourseLevel>("beginner");
  const [selectedCourse, setSelectedCourse] = useState<CourseOptionValue | "">("");

  const handleViewCurriculum = (level: CourseLevel) => {
    setSelectedCurriculum(level);
    scrollToSectionId("curriculum");
  };

  const handleSelectCourseForEnroll = (option: CourseOptionValue) => {
    setSelectedCourse(option);
    scrollToSectionId("enroll-form");
  };

  return (
    <>
      <CourseHeroSection onSelectTrack={setSelectedCurriculum} />
      <CourseTechShowcase />
      <CourseSelectionSection
        onViewCurriculum={handleViewCurriculum}
        onSelectCourseForEnroll={handleSelectCourseForEnroll}
      />
      <CourseCurriculumSection
        activeLevel={selectedCurriculum}
        onChangeLevel={setSelectedCurriculum}
      />
      <CourseProjectsSection />
      <CourseLeadFormSection
        selectedCourse={selectedCourse}
        onCourseChange={setSelectedCourse}
      />
      <CourseFaqSection />
      <CourseFinalCtaSection />
    </>
  );
}
